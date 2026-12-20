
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
            logs.append(" ".join(str(a) for a in args))
        if m.get("id")==mid[0]: return m
send("Page.enable"); send("Runtime.enable")
send("Page.navigate", {"url":"https://tasukete-vue.vercel.app/login"})
time.sleep(6)

# Login
expr = """
(() => {
  const inp = document.querySelector('input[inputmode="numeric"]');
  if (!inp) return 'sem input';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
  setter.call(inp, '0801');
  inp.dispatchEvent(new InputEvent('input', {bubbles:true}));
  const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.textContent));
  btn.click();
  return 'ok';
})()
"""
r = send("Runtime.evaluate", {"expression":expr, "returnByValue":True})
print("LOGIN:", r.get("result",{}).get("result",{}).get("value"))
time.sleep(7)

r = send("Runtime.evaluate", {"expression":"location.href", "returnByValue":True})
print("URL:", r.get("result",{}).get("result",{}).get("value"))

# Vai pra tela de produção e registra uma peça BOA
send("Page.navigate", {"url":"https://tasukete-vue.vercel.app/producao"})
time.sleep(5)

# Procura o botão de +1 ou BOA
expr2 = """
(() => {
  const btns = [...document.querySelectorAll('button')];
  const alvo = btns.find(b => /\+1|boa|registrar/i.test(b.textContent));
  if (!alvo) return 'botoes: ' + btns.map(b=>b.textContent.trim().slice(0,15)).join(', ');
  alvo.click();
  return 'clicado: ' + alvo.textContent.trim().slice(0,20);
})()
"""
r = send("Runtime.evaluate", {"expression":expr2, "returnByValue":True})
print("PROD:", r.get("result",{}).get("result",{}).get("value"))
time.sleep(4)

print("LOGS:", logs[-10:])
ws.close()
