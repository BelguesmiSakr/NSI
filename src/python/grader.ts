// Python-side runner/grader, shared by the browser worker and the Node content verifier.
import type { CodeTest } from '../domain/types.ts'

export interface TestResult {
  label: string
  ok: boolean
  got?: string
  expected?: string
  error?: string
}

export interface PyError {
  type: string
  message: string
  traceback: string
  line?: number
}

export interface RunResult {
  stdout: string
  stderr: string
  error: PyError | null
  tests: TestResult[]
  timeout?: boolean
  truncated?: boolean
}

/** Filename shown in tracebacks for the student's code. */
export const STUDENT_FILE = '<ton code>'

export const GRADER_PY = String.raw`
import sys, io, json, linecache, traceback as _tb

_STUDENT = '<ton code>'
_MAX_OUT = 20000

class _Capped(io.StringIO):
    def __init__(self):
        super().__init__()
        self.truncated = False
    def write(self, s):
        if self.tell() + len(s) > _MAX_OUT:
            self.truncated = True
            s = s[: max(0, _MAX_OUT - self.tell())]
        return super().write(s)

def _format_error(e):
    tb = e.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != _STUDENT:
        tb = tb.tb_next
    line = None
    if isinstance(e, SyntaxError) and e.filename == _STUDENT:
        line = e.lineno
        text = ''.join(_tb.format_exception_only(type(e), e))
    else:
        text = ''.join(_tb.format_exception(type(e), e, tb))
        t = tb
        while t is not None:
            if t.tb_frame.f_code.co_filename == _STUDENT:
                line = t.tb_lineno
            t = t.tb_next
    msg = str(e)
    if isinstance(e, SyntaxError):
        msg = e.msg or msg
    return {'type': type(e).__name__, 'message': msg, 'traceback': text, 'line': line}

def _short_repr(v):
    r = repr(v)
    return r if len(r) <= 300 else r[:297] + '...'

def _exc_matches(e, name):
    return any(c.__name__ == name for c in type(e).__mro__)

def _nsi_run(code, tests_json):
    tests = json.loads(tests_json)
    out, err = _Capped(), _Capped()
    res = {'stdout': '', 'stderr': '', 'error': None, 'tests': []}
    old_out, old_err, old_limit = sys.stdout, sys.stderr, sys.getrecursionlimit()
    sys.stdout, sys.stderr = out, err
    sys.setrecursionlimit(1000)
    ns = {'__name__': '__main__'}
    linecache.cache[_STUDENT] = (len(code), None, code.splitlines(True), _STUDENT)
    try:
        try:
            exec(compile(code, _STUDENT, 'exec'), ns)
        except BaseException as e:
            res['error'] = _format_error(e)
        if res['error'] is None:
            for t in tests:
                tns = dict(ns)
                r = {'label': t['label'], 'ok': False}
                try:
                    if t.get('setup'):
                        exec(compile(t['setup'], '<test>', 'exec'), tns)
                    if t.get('raises'):
                        r['expected'] = 'exception ' + t['raises']
                        try:
                            got = eval(compile(t['expr'], '<test>', 'eval'), tns)
                            r['got'] = _short_repr(got) + ' (aucune exception)'
                        except BaseException as e:
                            if _exc_matches(e, t['raises']):
                                r['ok'] = True
                                r['got'] = 'exception ' + type(e).__name__
                            else:
                                r['got'] = 'exception ' + type(e).__name__
                                r['error'] = type(e).__name__ + ': ' + str(e)
                    else:
                        got = eval(compile(t['expr'], '<test>', 'eval'), tns)
                        exp = eval(compile(t.get('expected', 'True'), '<test>', 'eval'), tns)
                        r['got'] = _short_repr(got)
                        r['expected'] = _short_repr(exp)
                        # A boolean is expected: 1 or 'True' must not pass for True.
                        r['ok'] = (got is exp) if type(exp) is bool else bool(got == exp)
                except BaseException as e:
                    r['error'] = type(e).__name__ + ': ' + str(e)
                    if 'expected' not in r and t.get('expected'):
                        r['expected'] = t['expected']
                res['tests'].append(r)
    finally:
        sys.stdout, sys.stderr = old_out, old_err
        sys.setrecursionlimit(old_limit)
    res['stdout'] = out.getvalue()
    res['stderr'] = err.getvalue()
    if out.truncated or err.truncated:
        res['truncated'] = True
    return json.dumps(res)
`

export function runCall(code: string, tests: CodeTest[]): string {
  return `_nsi_run(${JSON.stringify(code)}, ${JSON.stringify(JSON.stringify(tests))})`
}
