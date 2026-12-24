"""Run M.E.G.A.N. on this computer:  python server.py"""
import functools, http.server, pathlib, webbrowser
folder = pathlib.Path(__file__).parent
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=folder)
server = http.server.ThreadingHTTPServer(("127.0.0.1", 8000), handler)
webbrowser.open("http://localhost:8000")
server.serve_forever()
