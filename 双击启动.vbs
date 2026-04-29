Set ws=CreateObject("Wscript.Shell")
Set fso=CreateObject("Scripting.FileSystemObject")
p=fso.GetParentFolderName(Wscript.ScriptFullName)
Randomize
port=Int((60000-10000+1)*Rnd+10000)
cmd="powershell -WindowStyle Hidden -File """ & p & "\server.ps1""" " & port & " """ & p & """"
ws.Run cmd, 0
Wscript.Sleep 2000
ws.Run "http://localhost:" & port & "/index.html"
