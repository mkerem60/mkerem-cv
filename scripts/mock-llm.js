const http = require('node:http');

http
  .createServer((req, res) => {
    if (req.method !== 'POST') {
      res.writeHead(404).end();
      return;
    }
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const parsed = JSON.parse(body);
      console.log(
        'istek:',
        parsed.model,
        '| mesaj:',
        parsed.messages.length,
        '| stream:',
        parsed.stream,
        '| reasoning:',
        parsed.reasoning_effort,
        '| system ilk 60:',
        JSON.stringify(parsed.messages[0].content.slice(0, 60)),
      );

      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache',
      });

      const words = ['Merhaba.', ' Bu', ' sahte', ' sağlayıcıdan', ' gelen', ' akış', ' cevabı.'];
      let i = 0;
      const timer = setInterval(() => {
        if (i >= words.length) {
          res.write('data: [DONE]\n\n');
          clearInterval(timer);
          res.end();
          return;
        }
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: words[i] } }] })}\n\n`);
        i += 1;
      }, 60);
    });
  })
  .listen(4999, '127.0.0.1', () => console.log('mock llm: 4999'));
