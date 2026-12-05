"""Execute only website samples using an explicitly supplied private interpreter.

No private source is copied. File-writing samples run in disposable folders.
Usage: python -B tests/verify_examples.py --source <private-project-folder>
"""
import argparse
import json
from pathlib import Path
import sys
import tempfile

sys.dont_write_bytecode = True
arguments = argparse.ArgumentParser(description=__doc__)
arguments.add_argument('--source', required=True, type=Path)
options = arguments.parse_args()
sys.path.insert(0, str(options.source.resolve()))
from deltatext.runtime import Interpreter

root = Path(__file__).resolve().parents[1]
examples = json.loads((root / 'content' / 'examples.json').read_text(encoding='utf-8'))
checks = 0
for example in examples:
    cases = [{'inputs': example.get('inputs', []), 'expected': example['output']}] + example.get('cases', [])
    for case in cases:
        with tempfile.TemporaryDirectory(prefix='deltatext-website-') as temporary:
            output = []
            answers = iter(case['inputs'])
            def input_fn(prompt):
                output.append(prompt)
                return next(answers)
            def output_fn(message):
                output.append(message + '\n')
            Interpreter(input_fn=input_fn, output_fn=output_fn, base_directory=temporary).run(example['code'], example['filename'])
            actual = ''.join(output).rstrip('\n')
            if 'expected' in case:
                assert actual == case['expected'], f"{example['filename']}: {actual!r} != {case['expected']!r}"
            else:
                assert actual.endswith(case['lastLine']), f"{example['filename']}: missing {case['lastLine']}"
            for filename, expected in example.get('files', {}).items():
                assert (Path(temporary) / filename).read_text(encoding='utf-8') == expected
            checks += 1
    print(f"PASS {example['filename']}")
print(f'{checks} executions passed across {len(examples)} programs. Private source was read only.')
