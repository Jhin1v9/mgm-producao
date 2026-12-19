
import json, urllib.request, websocket, time
tabs = json.loads(urllib.request.urlopen("http://localhost:9222/json", timeout=10).read())
page = next((t for t in tabs if t.get("type")=="page" and "tasukete" in t.get("url","")), None)
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=30, suppress_origin=True)
mid=[0]
def send(method, params=None):
    mid[0]+=1
    ws.send(json.dumps({"id":mid[0],"method":method,"params":params or {}}))
    while True:
        m=json.loads(ws.recv())
        if m.get("id")==mid[0]: return m
send("Runtime.enable")

# espera e observa a URL mudar
for i in range(6):
    time.sleep(2)
    r = send("Runtime.evaluate", {"expression":"location.href + ' | app:' + (document.querySelector('#app')?document.querySelector('#app').innerText.slice(0,80).replace(/\\n/g,' / '):'sem')", "returnByValue":True})
    print(f"t+{2*(i+1)}s:", r.get("result",{}).get("result",{}).get("value"))
ws.close()
