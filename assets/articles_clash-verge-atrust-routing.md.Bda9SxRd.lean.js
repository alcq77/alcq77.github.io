import{_ as u}from"./chunks/ArticlePage.B3eJjdtq.js";import{o as a,c as n,q as l}from"./chunks/framework.Biz6_gAU.js";const h=JSON.parse('{"title":"Windows 上 Clash TUN 与 aTrust 冲突怎么解决","titleTemplate":":title · 知行笔记","description":"在 Windows 上分别使用 Clash TUN 和 aTrust 都正常，同时打开却出现网页超时或企业应用无法加载，可以先对比两者单独运行与同时运行的结果。若确认冲突出现在同时运行时，可在企业批准的前提下，把 aTrust 放进 Doc","frontmatter":{"title":"Windows 上 Clash TUN 与 aTrust 冲突怎么解决","titleTemplate":":title · 知行笔记","description":"在 Windows 上分别使用 Clash TUN 和 aTrust 都正常，同时打开却出现网页超时或企业应用无法加载，可以先对比两者单独运行与同时运行的结果。若确认冲突出现在同时运行时，可在企业批准的前提下，把 aTrust 放进 Doc","kb":"{\\"kind\\":\\"article\\",\\"doc\\":{\\"id\\":\\"clash-verge-atrust-routing\\",\\"title\\":\\"Windows 上 Clash TUN 与 aTrust 冲突怎么解决\\",\\"category\\":\\"容器运维\\",\\"tags\\":[\\"Clash Verge Rev\\",\\"Mihomo\\",\\"TUN\\",\\"aTrust\\",\\"VPN\\",\\"Docker Desktop\\",\\"SOCKS5\\",\\"Fake IP\\",\\"DNS\\",\\"Windows\\"],\\"readingMinutes\\":12},\\"toc\\":[{\\"title\\":\\"1. 先确认问题只在两个客户端同时运行时出现\\",\\"level\\":2,\\"id\\":\\"1-先确认问题只在两个客户端同时运行时出现\\"},{\\"title\\":\\"2. 创建 aTrust 容器并单独验证 SOCKS5\\",\\"level\\":2,\\"id\\":\\"2-创建-atrust-容器并单独验证-socks5\\"},{\\"title\\":\\"准备镜像与启动配置\\",\\"level\\":3,\\"id\\":\\"准备镜像与启动配置\\"},{\\"title\\":\\"验证本地端口和企业应用响应\\",\\"level\\":3,\\"id\\":\\"验证本地端口和企业应用响应\\"},{\\"title\\":\\"3. 让 Clash 只转发指定企业域名\\",\\"level\\":2,\\"id\\":\\"3-让-clash-只转发指定企业域名\\"},{\\"title\\":\\"4. 一开始能用，后来又打不开\\",\\"level\\":2,\\"id\\":\\"4-一开始能用后来又打不开\\"}],\\"standaloneTitle\\":\\"\\"}"},"headers":[],"relativePath":"articles/clash-verge-atrust-routing.md","filePath":"articles/clash-verge-atrust-routing.md"}'),t={name:"articles/clash-verge-atrust-routing.md"},i=Object.assign(t,{setup(p){const s=`<p>在 Windows 上分别使用 Clash TUN 和 aTrust 都正常，同时打开却出现网页超时或企业应用无法加载，可以先对比两者单独运行与同时运行的结果。若确认冲突出现在同时运行时，可在企业批准的前提下，把 aTrust 放进 Docker Desktop 的 Linux 容器，再让 Clash 只把指定企业域名转给容器的 SOCKS5 代理。</p>
<blockquote>
<p>浏览器 → Clash TUN → 企业域名规则 → 本机 SOCKS5 → 容器内 aTrust → 已授权的企业应用</p>
</blockquote>
<p>以下以 Clash Verge Rev、Mihomo 和 Docker Desktop 的 Linux 容器为例。使用容器前，先确认企业允许 Linux 客户端、容器运行方式以及本机代理转发。登录、设备准入和应用访问权限照常由企业平台管理。已有扩展脚本时先备份，再合并示例中的节点和规则。</p>
<h2 id="1-先确认问题只在两个客户端同时运行时出现"><span id="先确认问题只在两个客户端同时运行时出现" aria-hidden="true"></span>1. 先确认问题只在两个客户端同时运行时出现</h2>
<p>在同一网络下，用同一个浏览器分别打开原本能访问的公网网页和已授权的企业应用。每轮只切换下表所列的客户端状态，等连接稳定后重新发起请求。</p>
<table>
<thead>
<tr>
<th>场景</th>
<th>应该观察什么</th>
</tr>
</thead>
<tbody>
<tr>
<td>Windows 版 aTrust 断开，只开 Clash TUN</td>
<td>公网网页应按现有规则打开。若失败，先排查 Clash TUN 的启动状态、节点和 DNS</td>
</tr>
<tr>
<td>关闭 Clash TUN 和系统代理，只连接 Windows 版 aTrust</td>
<td>先确认 aTrust 登录成功并能打开企业应用。若失败，先处理 VPN 登录、应用授权或企业服务本身</td>
</tr>
<tr>
<td>两个客户端同时打开</td>
<td>第一次和第二次各自可用，这一步才出现超时或无法加载，说明故障与两者同时运行有关。再考虑隔离网络路径</td>
</tr>
</tbody>
</table>
<p>切换到容器方案时，先断开 Windows 原生 aTrust，再通过容器登录。复查时应保留 Clash TUN，以覆盖实际使用场景。</p>
<h2 id="2-创建-atrust-容器并单独验证-socks5"><span id="创建-atrust-容器并单独验证-socks5" aria-hidden="true"></span>2. 创建 aTrust 容器并单独验证 SOCKS5</h2>
<h3 id="准备镜像与启动配置">准备镜像与启动配置</h3>
<p>准备能运行 Linux 容器的 Docker Desktop、一个 VNC 查看器，以及企业批准的容器镜像。本例使用提供 VNC、SOCKS5 和 Chromium 的 Docker-aTrust 版本，假定已经按项目文档或企业交付流程获得可用的本地镜像。先确认客户端版本、CPU 架构和镜像来源符合企业要求。镜像内的端口与环境变量以所用版本为准。<a href="https://github.com/realZillionX/Docker-aTrust/blob/main/README.en.md">Docker-aTrust 镜像准备与启动说明</a></p>
<p>将下面保存为 <code>compose.yaml</code>。若通过企业渠道取得的镜像标签不同，替换 <code>image</code>。示例中 <code>15901</code> 是 Windows 本机的 VNC 端口，<code>11080</code> 是 Clash 要连接的 SOCKS5 端口。镜像内部的 HTTP 代理仍由容器运行，Windows 侧只发布本例用到的两个端口。</p>
<pre><code class="hljs language-yaml"><span class="hljs-attr">services:</span>
  <span class="hljs-attr">atrust:</span>
    <span class="hljs-attr">image:</span> <span class="hljs-string">atrust-ubuntu:chromium</span>
    <span class="hljs-attr">container_name:</span> <span class="hljs-string">atrust-vpn</span>
    <span class="hljs-attr">devices:</span>
      <span class="hljs-bullet">-</span> <span class="hljs-string">/dev/net/tun:/dev/net/tun</span>
    <span class="hljs-attr">cap_add:</span>
      <span class="hljs-bullet">-</span> <span class="hljs-string">NET_ADMIN</span>
    <span class="hljs-attr">sysctls:</span>
      <span class="hljs-attr">net.ipv4.conf.default.route_localnet:</span> <span class="hljs-string">&quot;1&quot;</span>
    <span class="hljs-attr">shm_size:</span> <span class="hljs-string">512m</span>
    <span class="hljs-attr">environment:</span>
      <span class="hljs-attr">CHROMIUM:</span> <span class="hljs-string">&quot;1&quot;</span>
      <span class="hljs-attr">PASSWORD:</span> <span class="hljs-string">\${ATRUST_VNC_PASSWORD:?set</span> <span class="hljs-string">ATRUST_VNC_PASSWORD</span> <span class="hljs-string">before</span> <span class="hljs-string">starting}</span>
    <span class="hljs-attr">ports:</span>
      <span class="hljs-bullet">-</span> <span class="hljs-string">&quot;127.0.0.1:15901:5901&quot;</span>
      <span class="hljs-bullet">-</span> <span class="hljs-string">&quot;127.0.0.1:11080:1080&quot;</span>
    <span class="hljs-attr">volumes:</span>
      <span class="hljs-bullet">-</span> <span class="hljs-string">atrust-data:/root</span>
    <span class="hljs-attr">restart:</span> <span class="hljs-string">unless-stopped</span>

<span class="hljs-attr">volumes:</span>
  <span class="hljs-attr">atrust-data:</span>
</code></pre>
<p>在保存配置的目录打开 PowerShell。VNC 使用单独生成的密码，拥有 Docker 管理权限的用户可读取容器环境变量。企业 VPN 的账号和密码在 aTrust 窗口里填写。</p>
<pre><code class="hljs language-powershell"><span class="hljs-comment"># 生成这一部署专用的 VNC 密码，供当前 PowerShell 会话中的 Compose 使用</span>
<span class="hljs-variable">$env:ATRUST_VNC_PASSWORD</span> = [<span class="hljs-type">guid</span>]::NewGuid().ToString(<span class="hljs-string">&#x27;N&#x27;</span>).Substring(<span class="hljs-number">0</span>, <span class="hljs-number">8</span>)
<span class="hljs-comment"># 校验 Compose 配置，避免把渲染后的密码打印出来</span>
docker compose config <span class="hljs-literal">--quiet</span>
<span class="hljs-comment"># 校验通过后启动容器，使用已准备好的本地镜像</span>
docker compose up <span class="hljs-literal">-d</span> <span class="hljs-literal">--pull</span> never
<span class="hljs-comment"># 确认服务处于 Up，并显示本机端口映射</span>
docker compose <span class="hljs-built_in">ps</span>
<span class="hljs-comment"># 在本机查看 VNC 密码，输入查看器时使用</span>
<span class="hljs-variable">$env:ATRUST_VNC_PASSWORD</span>
</code></pre>
<p>VNC 查看器连接本机 <code>127.0.0.1</code> 的 TCP 端口 <code>15901</code>。端口输入格式取决于查看器。进入桌面后打开 aTrust，在容器内完成浏览器登录，直到客户端显示已连接。将 VNC 密码保存在受管密码库，再次运行 Compose 前从密码库取回并设置到当前终端。调整容器配置前先记录卷和端口，保留数据卷并预留重新认证时间。</p>
<h3 id="验证本地端口和企业应用响应">验证本地端口和企业应用响应</h3>
<p>已有容器可从这里开始。下面的参数用于核对现有容器是否满足同样的条件：</p>
<table>
<thead>
<tr>
<th>配置</th>
<th>用途</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>--device /dev/net/tun</code></td>
<td>把 Linux TUN 设备交给需要创建 VPN 接口的容器</td>
</tr>
<tr>
<td><code>--cap-add NET_ADMIN</code></td>
<td>允许该容器配置自己的接口和路由</td>
</tr>
<tr>
<td><code>-p 127.0.0.1:11080:1080</code></td>
<td>假设镜像在容器内监听 1080，仅向 Windows 本机发布 SOCKS5 端口</td>
</tr>
<tr>
<td><code>--sysctl net.ipv4.conf.default.route_localnet=1</code></td>
<td>所选镜像明确要求时，在创建容器时配置，让之后创建的接口继承该值</td>
</tr>
<tr>
<td>持久化卷和桌面端口</td>
<td>沿用镜像文档和现有配置，桌面端口同样绑定本机，使用独立的桌面密码</td>
</tr>
</tbody>
</table>
<p>遇到缺少 <code>/dev/net/tun</code>、不支持 sysctl 或无法启动时，先对照镜像项目的 Docker Desktop 兼容条件。变更创建参数需要重建容器，提前记录当前镜像、卷和端口，预留重新认证的时间。保留原容器作回退时须先停止它，避免争用同一个本机端口。<a href="https://github.com/realZillionX/Docker-aTrust/blob/main/README.en.md">Docker-aTrust 启动与排障文档</a></p>
<p>在 Windows PowerShell 执行。将 <code>atrust-vpn</code>、端口、URL 换成当前环境中的值：</p>
<pre><code class="hljs language-powershell"><span class="hljs-comment"># 查看容器是否正在运行</span>
docker inspect atrust<span class="hljs-literal">-vpn</span> <span class="hljs-literal">--format</span> <span class="hljs-string">&#x27;{{.State.Status}}&#x27;</span>
<span class="hljs-comment"># 查看容器 SOCKS5 端口实际绑定到哪个宿主机地址</span>
docker port atrust<span class="hljs-literal">-vpn</span> <span class="hljs-number">1080</span>/tcp
<span class="hljs-comment"># 只测试本机代理 TCP 端口，预期 TcpTestSucceeded 为 True</span>
<span class="hljs-built_in">Test-NetConnection</span> <span class="hljs-number">127.0</span>.<span class="hljs-number">0.1</span> <span class="hljs-literal">-Port</span> <span class="hljs-number">11080</span>
<span class="hljs-comment"># 明确走容器 SOCKS5，并把目标主机名交给代理解析</span>
curl.exe <span class="hljs-literal">--noproxy</span> <span class="hljs-string">&#x27;unused.invalid&#x27;</span> <span class="hljs-literal">--proxy</span> <span class="hljs-string">&#x27;socks5h://127.0.0.1:11080&#x27;</span> <span class="hljs-literal">--connect-timeout</span> <span class="hljs-number">5</span> <span class="hljs-literal">--max-time</span> <span class="hljs-number">15</span> <span class="hljs-literal">--silent</span> <span class="hljs-literal">--show-error</span> <span class="hljs-literal">--output</span> NUL <span class="hljs-literal">--write-out</span> <span class="hljs-string">&#x27;HTTP %{http_code}\\n&#x27;</span> <span class="hljs-string">&#x27;https://portal.corp.example.com/&#x27;</span>
</code></pre>
<p><code>--noproxy 'unused.invalid'</code> 覆盖环境里的代理排除列表，使示例目标仍走明确指定的 SOCKS5。正常时，<code>docker port</code> 显示 <code>127.0.0.1:11080</code>，curl 返回应用的 <code>200</code> 或跳转到预期登录页的 <code>302</code>。收到预期响应后进入第 3 节，再用浏览器确认登录及实际业务页面。若输出 <code>HTTP 000</code>，先根据第 4 节的错误和路由结果查通这条链路。<a href="https://curl.se/docs/manpage.html">curl 代理参数</a></p>
<h2 id="3-让-clash-只转发指定企业域名"><span id="让-clash-只转发指定企业域名" aria-hidden="true"></span>3. 让 Clash 只转发指定企业域名</h2>
<p>以下示例放到当前订阅的「扩展脚本」。若已有 <code>main</code>，把其中添加代理和前置规则的逻辑合入现有函数。示例只把两个列出的域名交给容器，分别代表入口和登录跳转。访问其他企业子域时，按实际请求补充。同一专用域后缀下确实有多个相互依赖的服务，可用 <code>DOMAIN-SUFFIX</code> 匹配这个专用后缀。</p>
<pre><code class="hljs language-javascript"><span class="hljs-keyword">function</span> <span class="hljs-title function_">main</span>(<span class="hljs-params">config</span>) {
  <span class="hljs-keyword">const</span> proxyName = <span class="hljs-string">&quot;aTrust-SOCKS&quot;</span>;
  <span class="hljs-keyword">const</span> proxy = { <span class="hljs-attr">name</span>: proxyName, <span class="hljs-attr">type</span>: <span class="hljs-string">&quot;socks5&quot;</span>, <span class="hljs-attr">server</span>: <span class="hljs-string">&quot;127.0.0.1&quot;</span>, <span class="hljs-attr">port</span>: <span class="hljs-number">11080</span> };
  <span class="hljs-keyword">const</span> rules = [
    <span class="hljs-string">\`DOMAIN,portal.corp.example.com,<span class="hljs-subst">\${proxyName}</span>\`</span>,
    <span class="hljs-string">\`DOMAIN,login.corp.example.com,<span class="hljs-subst">\${proxyName}</span>\`</span>,
  ];

  config.<span class="hljs-property">proxies</span> = [
    proxy,
    ...(config.<span class="hljs-property">proxies</span> || []).<span class="hljs-title function_">filter</span>(<span class="hljs-function">(<span class="hljs-params">item</span>) =&gt;</span> item.<span class="hljs-property">name</span> !== proxyName),
  ];
  config.<span class="hljs-property">rules</span> = [
    ...rules,
    ...(config.<span class="hljs-property">rules</span> || []).<span class="hljs-title function_">filter</span>(<span class="hljs-function">(<span class="hljs-params">rule</span>) =&gt;</span> !rules.<span class="hljs-title function_">includes</span>(rule)),
  ];
  <span class="hljs-keyword">return</span> config;
}
</code></pre>
<p>节点对象放进 <code>config.proxies</code>，匹配规则放进 <code>config.rules</code>。目标域名规则放在通用规则之前，避免被已有的兜底规则提前匹配。将节点名设为当前订阅未占用的名称，并将端口改成第 2 节查到的实际绑定端口。</p>
<p>保存后重新「使用」当前订阅，在规则模式下开启 TUN。用浏览器打开企业页面，在 Clash「连接」中检查入口与登录跳转是否都命中 <code>aTrust-SOCKS</code>，再访问一个原本可用的公网网站确认仍走预期链路。若浏览器有独立代理设置，也要留意它实际选用的路径。</p>
<p>订阅刷新后再看一次生成配置。扩展脚本随绑定的订阅重新应用，切换或删除后新建订阅时，要核对脚本是否仍绑定。需要回退时恢复原扩展脚本并重新使用订阅，然后按原企业客户端方式访问。<a href="https://www.clashverge.dev/guide/extend.html">Clash Verge Rev 扩展脚本</a></p>
<h2 id="4-一开始能用后来又打不开"><span id="一开始能用后来又打不开" aria-hidden="true"></span>4. 一开始能用，后来又打不开</h2>
<p>先保留发生故障时的状态。看连接实际命中的节点，确认容器中的 aTrust 登录状态，再用下面两组请求区分 Windows TUN 路径与容器代理路径：</p>
<pre><code class="hljs language-powershell"><span class="hljs-comment"># 查 Windows 侧返回的 A 记录，便于与容器的解析结果对照</span>
<span class="hljs-built_in">Resolve-DnsName</span> portal.corp.example.com <span class="hljs-literal">-Type</span> A <span class="hljs-literal">-DnsOnly</span>
<span class="hljs-comment"># 查容器侧的 IPv4 解析结果</span>
docker exec atrust<span class="hljs-literal">-vpn</span> getent ahostsv4 portal.corp.example.com
<span class="hljs-comment"># 用刚才查到的真实企业 IPv4 地址替换 192.0.2.40，检查出口设备</span>
docker exec atrust<span class="hljs-literal">-vpn</span> ip route get <span class="hljs-number">192.0</span>.<span class="hljs-number">2.40</span>
<span class="hljs-comment"># 跳过 curl 的显式代理，保留系统层的 Clash TUN 路径</span>
curl.exe <span class="hljs-literal">--noproxy</span> <span class="hljs-string">&#x27;*&#x27;</span> <span class="hljs-literal">--connect-timeout</span> <span class="hljs-number">5</span> <span class="hljs-literal">--max-time</span> <span class="hljs-number">15</span> <span class="hljs-literal">--silent</span> <span class="hljs-literal">--show-error</span> <span class="hljs-literal">--output</span> NUL <span class="hljs-literal">--write-out</span> <span class="hljs-string">&#x27;TUN HTTP %{http_code}\\n&#x27;</span> <span class="hljs-string">&#x27;https://portal.corp.example.com/&#x27;</span>
<span class="hljs-comment"># 用同一 URL 直接走容器 SOCKS5，便于对照</span>
curl.exe <span class="hljs-literal">--noproxy</span> <span class="hljs-string">&#x27;unused.invalid&#x27;</span> <span class="hljs-literal">--proxy</span> <span class="hljs-string">&#x27;socks5h://127.0.0.1:11080&#x27;</span> <span class="hljs-literal">--connect-timeout</span> <span class="hljs-number">5</span> <span class="hljs-literal">--max-time</span> <span class="hljs-number">15</span> <span class="hljs-literal">--silent</span> <span class="hljs-literal">--show-error</span> <span class="hljs-literal">--output</span> NUL <span class="hljs-literal">--write-out</span> <span class="hljs-string">&#x27;SOCKS HTTP %{http_code}\\n&#x27;</span> <span class="hljs-string">&#x27;https://portal.corp.example.com/&#x27;</span>
</code></pre>
<table>
<thead>
<tr>
<th>现场现象</th>
<th>下一步</th>
</tr>
</thead>
<tbody>
<tr>
<td>入口打开，登录或资源加载卡住</td>
<td>在浏览器网络面板找失败请求的主机名，再到 Clash 连接页确认该域名命中的规则</td>
</tr>
<tr>
<td>SOCKS5 请求可达，TUN 路径失败</td>
<td>优先核对生效配置、规则顺序和浏览器代理，确认域名确实交给 SOCKS5</td>
</tr>
<tr>
<td>容器仍在运行，VPN 地址还在，企业地址却走容器默认网卡</td>
<td>检查 aTrust 是否显示空闲超时或会话过期，重新认证后复查 VPN 路由与页面</td>
</tr>
<tr>
<td>Windows 返回 Clash Fake IP，容器也得到相同的虚拟地址</td>
<td>重点核对容器用于企业域名的 DNS 路径。Fake IP 是供 Clash 恢复域名的映射值，连接企业资源须走可用的企业解析与路由</td>
</tr>
<tr>
<td>curl 报 <code>(35)</code></td>
<td>TLS 建连阶段失败。结合两条路径、代理日志及 DNS 结果区分临时连接问题、解析异常和服务端问题</td>
</tr>
<tr>
<td>curl 报 <code>(60)</code></td>
<td>已进入证书验证。核对主机名、证书链和当前客户端的信任库，向企业 IT 获取受管 CA 配置</td>
</tr>
</tbody>
</table>
<p>间歇故障时，一次恢复前后的解析差异只能缩小排查范围。尽量在同一次故障中重跑对照，再决定是否调整 DNS。容器的自动重启策略只负责拉起容器。网关要求重新认证时，按企业客户端流程重新登录，随后确认企业路由恢复，并复测代理与浏览器。</p>
`;return(c,e)=>(a(),n("div",null,[l(u,{doc:JSON.parse(c.$frontmatter.kb).doc,content:s,base:"../"},null,8,["doc"])]))}});export{h as __pageData,i as default};
