
import json, urllib.request, websocket, time

tabs = json.loads(urllib.request.urlopen("http://localhost:9222/json", timeout=10).read())
page = next((t for t in tabs if t.get("type")=="page" and "tasukete" in t.get("url","")), None)
if not page:
    page = next((t for t in tabs if t.get("type")=="page"), None)

ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=30, suppress_origin=True)
mid=[0]
def send(method, params=None):
    mid[0]+=1
    ws.send(json.dumps({"id":mid[0],"method":method,"params":params or {}}))
    while True:
        m=json.loads(ws.recv())
        if m.get("id")==mid[0]: return m

send("Page.enable"); send("Runtime.enable")
send("Page.navigate", {"url":"https://tasukete-vue.vercel.app/login"})
time.sleep(4)

expr = """
(() => {
  const inp = document.querySelector('input[inputmode="numeric"], input[type="text"]');
  if (!inp) return 'ERR: sem input';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
  setter.call(inp, '0801');
  inp.dispatchEvent(new Event('input', {bubbles:true}));
  const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.textContent));
  if (!btn) return 'ERR: sem botao';
  btn.click();
  return 'clicado';
})()
"""
r = send("Runtime.evaluate", {"expression":expr, "returnByValue":True})
print("login:", r.get("result",{}).get("result",{}).get("value"))
time.sleep(6)

r = send("Runtime.evaluate", {"expression":"location.href", "returnByValue":True})
print("url:", r.get("result",{}).get("result",{}).get("value"))

expr2 = "document.querySelector('#app') ? document.querySelector('#app').innerText.slice(0,500) : 'sem #app'"
r = send("Runtime.evaluate", {"expression":expr2, "returnByValue":True})
print("app:", r.get("result",{}).get("result",{}).get("value"))
ws.close()
