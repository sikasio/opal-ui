"""Tiny stand-in for the brotli package: uses the Brotli built into Node."""
import subprocess
MODE_GENERIC, MODE_TEXT, MODE_FONT = 0, 1, 2
__version__ = "1.0.9"
def _run(js, data): return subprocess.run(["node", "-e", js], input=data, stdout=subprocess.PIPE, check=True).stdout
def compress(string, mode=MODE_GENERIC, quality=11, lgwin=22, lgblock=0):
    return _run("const z=require('zlib'),c=z.constants;process.stdout.write(z.brotliCompressSync(require('fs').readFileSync(0),{params:{[c.BROTLI_PARAM_MODE]:%d,[c.BROTLI_PARAM_QUALITY]:%d}}))" % (mode, quality), string)
def decompress(string): return _run("process.stdout.write(require('zlib').brotliDecompressSync(require('fs').readFileSync(0)))", string)
