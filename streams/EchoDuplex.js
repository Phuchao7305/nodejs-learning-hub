const { Duplex } = require("stream");

class EchoDuplex extends Duplex {
  constructor(options) {
    super(options);
    this.data = [];
  }
  // Ghi dữ liệu vào
  _write(chunk, encoding, callback) {
    this.data.push(chunk);
    callback();
  }
  // Đọc dữ liệu ra (Echo lại những gì đã nhận)
  _read(size) {
    while (this.data.length > 0) {
      const chunk = this.data.shift();
      if (!this.push(chunk)) break;
    }
    this.push(null); // Kết thúc stream
  }
}

module.exports = EchoDuplex;
