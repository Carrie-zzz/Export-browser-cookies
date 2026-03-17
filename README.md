# Export-browser-cookies
导出浏览器凭证

使用方式
- 确保 Chrome/Chromium 开启了远程调试端口，例如：
  /Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --remote-debugging-port=9222
- 安装依赖并运行脚本：
  npm install
  node export-cookies.js

输出
- 默认输出为 JSON 数组，格式类似：
```
[
  {
    "name": "HMACCOUNT",
    "value": "9992F43BBBF1421B",
    "domain": ".newrank.cn",
    "path": "/",
    "expires": 1774265007,
    "httpOnly": false,
    "secure": true,
    "sameSite": "Lax"
  },
  ...
]
```

说明
- 脚本通过 Chrome DevTools 协议的 Network.getAllCookies 获取浏览器中所有 cookies。
- 你也可以通过传参调整行为，当前实现默认导出所有 cookie。未来可扩展支持只导出当前标签页的 cookie。 
