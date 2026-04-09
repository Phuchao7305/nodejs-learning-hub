const http = require("http");
const fs = require("fs");
const url = require("url");
const path = require("path");

const emitter = require("./events/AppEmitter");
const TextTransform = require("./streams/TextTransform");
const EchoDuplex = require("./streams/EchoDuplex");

emitter.on("log", (msg) => {
  const logWriter = fs.createWriteStream("./data/log.txt", { flags: "a" });
  logWriter.write(`[${new Date().toLocaleString()}] ${msg}\n`);
  logWriter.end();
});

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  if (pathname === "/") {
    fs.readFile("./views/index.html", (err, data) => {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
  } else if (pathname === "/events") {
    emitter.emit("log", "Truy cập trang Events");
    fs.readFile("./views/events.html", (err, data) => {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
  } else if (pathname === "/request") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.write("<h1>Thông tin Request</h1>");
    res.write(`<p><b>URL:</b> ${req.url}</p>`);
    res.write(`<p><b>Method:</b> ${req.method}</p>`);
    res.write(
      "<h3>Headers:</h3><pre>" +
        JSON.stringify(req.headers, null, 2) +
        "</pre>",
    );
    res.end();
  } else if (pathname === "/streams") {
    fs.readFile("./views/streams.html", (err, data) => {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
  } else if (pathname === "/read-story") {
    const reader = fs.createReadStream("./data/story.txt");
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    reader.pipe(res);
  } else if (pathname === "/write-log" && req.method === "POST") {
    const writer = fs.createWriteStream("./data/log.txt", { flags: "a" });
    req.pipe(writer);
    req.on("end", () => {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Đã ghi log thành công!");
    });
  } else if (pathname === "/transform-text" && req.method === "POST") {
    const transform = new TextTransform();
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    req.pipe(transform).pipe(res);
  } else if (pathname === "/duplex-echo" && req.method === "POST") {
    const duplex = new EchoDuplex();
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    req.pipe(duplex).pipe(res);
  } else if (pathname === "/json") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ message: "Dữ liệu JSON", status: "OK" }));
  } else if (pathname === "/image") {
    const imgStream = fs.createReadStream("./public/images/test.jpg");
    res.writeHead(200, { "Content-Type": "image/jpeg" });
    imgStream.pipe(res);
  } else if (pathname === "/download-log") {
    res.writeHead(200, {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": "attachment; filename=log.txt",
    });
    fs.createReadStream("./data/log.txt").pipe(res);
  } else {
    res.writeHead(404);
    res.end("Not Found");
  }
});

server.listen(3000, () => console.log("Server: http://localhost:3000"));
