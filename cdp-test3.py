
import json, urllib.request, websocket, time

tabs = json.loads(urllib.request.urlopen("http://localhost:9222/json", timeout=10).read())
page = next((t for t in tabs if t.get("type")=="page" and "tasukete" in t.get("url","")), None)
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=30, suppress_origin=True)
mid=[0]; logs=[]
def send(method, params=None):
    mid[0]+=1
    ws.send(json.dumps({"id":mid[0],"method":method,"params":params or {}}))
    while True:
        m=json.loads(ws.recv())
        if m.get("method")=="Runtime.consoleAPICalled":
            args=[a.get("value",a.get("description","")) for a in m["params"]["args"]]
            logs.append(f'[{m["params"]["type"]}] '+" ".join(str(a) for a in args))
        if m.get("id")==mid[0]: return m

send("Page.enable"); send("Runtime.enable")
send("Page.navigate", {"url":"https://tasukete-vue.vercel.app/login"})
time.sleep(5)

expr = """
(() => {
  const inp = document.querySelector('input[inputmode="numeric"], input[type="text"]');
  if (!inp) return 'ERR: sem input';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
  setter.call(inp, '0801');
  inp.dispatchEvent(new Event('input', {bubbles:true}));
  inp.dispatchEvent(new Event('change', {bubbles:true}));
  const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.textContent));
  if (!btn) return 'ERR: sem botao';
  return JSON.stringify({disabled: btn.disabled, matricula: inp.value, vueVal: inp.__vue__ ? 'tem' : 'nao'});
})()
"""
r = send("Runtime.evaluate", {"expression":expr, "returnByValue":True})
print("ESTADO:", r.get("result",{}).get("result",{}).get("value"))
time.sleep(1)

# clica de verdade
expr2 = """
(() => {
  const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.textContent));
  btn.click();
  return 'clicado disabled=' + btn.disabled;
})()
"""
r = send("Runtime.evaluate", {"expression":expr2, "returnByValue":True})
print("CLICK:", r.get("result",{}).get("result",{}).get("value"))
time.sleep(6)

r = send("Runtime.evaluate", {"expression":"JSON.stringify({href:location.href, sess:!!localStorage.getItem('tasukete_sess')})", "returnByValue":True})
print("DEPOIS:", r.get("result",{}).get("result",{}).get("value"))
print("--- CONSOLE ---")
for l in logs[-20:]: print(l)
ws.close()
