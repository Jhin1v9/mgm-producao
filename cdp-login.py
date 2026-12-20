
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
        if m.get("method")=="Runtime.exceptionThrown":
            d=m["params"]["exceptionDetails"]
            logs.append(f'[EXC] {d.get("text","")} {str(d.get("exception",{}).get("description",""))[:150]}')
        if m.get("id")==mid[0]: return m
send("Page.enable"); send("Runtime.enable")
send("Page.navigate", {"url":"https://tasukete-vue.vercel.app/login"})
time.sleep(6)

# Limpa storage e tenta login com logs
send("Runtime.evaluate", {"expression":"localStorage.clear(); sessionStorage.clear();"})
send("Page.navigate", {"url":"https://tasukete-vue.vercel.app/login"})
time.sleep(5)

expr = """
(async () => {
  const inp = document.querySelector('input[inputmode="numeric"]');
  if (!inp) return 'sem input';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
  setter.call(inp, '0801');
  inp.dispatchEvent(new InputEvent('input', {bubbles:true}));
  const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.textContent));
  if (!btn) return 'sem botao';
  btn.click();
  await new Promise(r => setTimeout(r, 8000));
  return JSON.stringify({
    href: location.href,
    sess: !!localStorage.getItem('tasukete_sess'),
    user: (JSON.parse(localStorage.getItem('tasukete_user')||'null')||{}).nome || null
  });
})()
"""
r = send("Runtime.evaluate", {"expression":expr, "returnByValue":True, "awaitPromise":True})
print("RESULT:", r.get("result",{}).get("result",{}).get("value"))
print("--- LOGS ---")
for l in logs[-20:]: print(l)
ws.close()
