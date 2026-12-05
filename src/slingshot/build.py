from pathlib import Path
s=Path("shell.html").read_text()
for k,f in [("THREE","three.min.js"),("WORLD","world.js"),("GAME","game.js")]:
    s=s.replace("/*"+k+"*/",Path(f).read_text().replace("</script","<\\/script"))
Path("SLINGSHOT.html").write_text(s.replace("</style>","</style>\n<!-- "+Path("THREE-LICENSE.txt").read_text()+" -->"))
