/**
 * browserJsRunner.js
 *
 * Runs candidate JavaScript safely inside an isolated Web Worker with a hard
 * 2.5s timeout so infinite loops or heavy recursion never freeze the main UI.
 */

export const runJavaScriptInSandbox = (code = '', timeoutMs = 2500) =>
  new Promise((resolve) => {
    if (typeof Worker === 'undefined') {
      resolve({
        stdout: '',
        stderr: 'Web Worker sandbox is unavailable in this browser.',
        exitCode: 1,
        engine: 'browser-worker',
      });
      return;
    }

    const workerSource = `
      self.onmessage = (e) => {
        const logs = [];
        const errors = [];
        const fmt = (v) => {
          if (typeof v === 'string') return v;
          try { return JSON.stringify(v); } catch { return String(v); }
        };
        const fakeConsole = {
          log: (...args) => logs.push(args.map(fmt).join(' ')),
          info: (...args) => logs.push(args.map(fmt).join(' ')),
          warn: (...args) => logs.push('[warn] ' + args.map(fmt).join(' ')),
          error: (...args) => errors.push(args.map(fmt).join(' ')),
        };
        try {
          const fn = new Function('console', e.data);
          const ret = fn(fakeConsole);
          if (ret !== undefined) logs.push('=> ' + fmt(ret));
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: errors.join('\\n'),
            exitCode: errors.length > 0 ? 1 : 0,
          });
        } catch (err) {
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: (err && err.stack) ? err.message : String(err),
            exitCode: 1,
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: `Execution timed out after ${timeoutMs}ms (check for infinite loops).`,
        exitCode: 1,
        engine: 'browser-worker',
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ ...event.data, engine: 'browser-worker' });
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: err.message || 'Runtime error in sandbox.',
        exitCode: 1,
        engine: 'browser-worker',
      });
    };

    worker.postMessage(String(code || ''));
  });
