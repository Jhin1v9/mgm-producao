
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
send("Runtime.enable")

# Tenta navegar direto pra /workspace (sessão já tá salva)
expr = """
(async () => {
  const { useAuthStore } = await import('/src/stores/auth.js').catch(e=>({}));
  // não temos acesso direto ao pinia store aqui; usa location direto
  window.location.href = '/workspace';
  return 'forcando navegacao';
})()
"""
r = send("Runtime.evaluate", {"expression":expr, "returnByValue":True, "awaitPromise":True})
print("NAV:", r.get("result",{}).get("result",{}).get("value"))
time.sleep(5)
r = send("Runtime.evaluate", {"expression":"location.href + ' | ' + (document.querySelector('#app')?document.querySelector('#app').innerText.slice(0,100).replace(/\\n/g,' / '):'sem app')", "returnByValue":True})
print("DEPOIS:", r.get("result",{}).get("result",{}).get("value"))
print("LOGS:")
for l in logs[-10:]: print(l)
ws.close()
