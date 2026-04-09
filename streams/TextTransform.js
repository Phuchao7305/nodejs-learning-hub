const { Transform } = require("stream");

class TextTransform extends Transform {
  _transform(chunk, encoding, callback) {
    const upper = chunk.toString().toUpperCase();
    this.push(upper);
    callback();
  }
}

module.exports = TextTransform;
