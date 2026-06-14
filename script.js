
// 待检测的网站列表
const sites = [
    { url: "https://lazxg547b.pages.dev/", name: "CloudeFlare Page", type: "CloudeflarePages" },
    { url: "https://lazx547.github.io/", name: "GitHub Page", type: "GithubPages" },
    { url: "https://lazx547-github-io.pages.dev/", name: "镜像page", type: "CloudeflarePages" }
];


// 工具函数: 带超时的fetch
async function fetchWithTimeout(resource, options = {}, timeout = 8000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(resource, {
            ...options,
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; AccessCheck/1.0)',
                ...options.headers,
            }
        });
        clearTimeout(id);
        return response;
    } catch (err) {
        clearTimeout(id);
        throw err;
    }
}


// 核心检测函数：更新卡片
async function checkSite(site, cardElement) {
    const statusSpan = cardElement.querySelector('.status-badge');

    // 设置加载状态
    statusSpan.innerHTML = '<span class="loading-spinner"></span>检测中';
    statusSpan.classList.add('loading');
    statusSpan.classList.remove('success', 'error');

    let finalStatus = '未知';
    let finalTitle = '—';
    let finalPreview = '正在尝试获取内容...';
    let httpStatus = '未获取';
    let accessOk = false;

    // 1. 先尝试直接fetch (会受CORS影响但至少能拿到opaque响应)
    try {
        const directResp = await fetchWithTimeout(site.url, { method: 'HEAD', mode: 'cors' }, 5000);
        httpStatus = `${directResp.status} ${directResp.statusText}`;
        if (directResp.ok) {
            accessOk = true;
            finalStatus = '✓ 可访问';
            statusSpan.classList.add('success');
        } else {
            finalStatus = `✕ 响应异常 (${directResp.status})`;
            statusSpan.classList.add('error');
            accessOk = false;
        }
    } catch (directErr) {
        console.log(`Direct fetch error (CORS/network) for ${site.url}:`, directErr);
        httpStatus = 'CORS/网络限制';
        finalStatus = '! 请求受限 (浏览器跨域阻止)';
        statusSpan.classList.add('error');
        accessOk = false;
    }

    // 更新UI
    statusSpan.innerHTML = finalStatus;
    titleSpan.innerText = finalTitle;
    previewDiv.innerText = finalPreview;
    statusTextSpan.innerText = httpStatus;

}

// 渲染所有卡片
function renderSites() {
    const grid = document.getElementById('sitesGrid');
    grid.innerHTML = '';
    for (let i = 0; i < sites.length; i++) {
        const site = sites[i];
        const card = document.createElement('div');
        card.className = 'site-card subd_a';
        card.dataset.url = site.url;
        card.dataset.type = site.type;
        card.dataset.svg = card.dataset.type === "CloudeflarePages" ?
            `<svg width="60" height="60" viewBox="0 0 1230.574 519.774" xmlns="http://www.w3.org/2000/svg"
                            preserveAspectRatio="xMidYMid meet">
                            <path fill="#F78100"
                                d="M784.025,512.011l5.872-20.311c6.998-24.169,4.394-46.511-7.349-62.926c-10.801-15.122-28.804-24.022-50.666-25.056l-414.114-5.281c-2.788-0.147-5.096-1.403-6.518-3.471c-1.44-2.123-1.773-4.856-0.886-7.478c1.366-4.08,5.41-7.164,9.62-7.349l417.954-5.299c49.576-2.271,103.252-42.505,122.048-91.564l23.837-62.28c0.657-1.696,0.952-3.493,0.94-5.294c-0.007-0.984-0.078-1.969-0.294-2.94C857.383,91.028,748.758,0,618.863,0c-119.685,0-221.312,77.254-257.76,184.623c-23.523-17.652-53.62-27.031-85.969-23.801c-57.423,5.706-103.565,51.94-109.271,109.363c-1.496,14.901-0.277,29.284,3.158,42.8C75.222,315.718,0,392.566,0,487.029c0,8.549,0.646,16.95,1.846,25.166c0.591,3.988,3.952,6.98,7.977,6.98l764.527,0.092c0.076,0,0.142-0.034,0.218-0.036C778.942,519.134,782.79,516.24,784.025,512.011z">
                            </path>
                            <path fill="#FBAC42"
                                d="M921.982,225.558c-3.841,0-7.663,0.111-11.466,0.295c-0.628,0.033-1.224,0.185-1.796,0.385c-1.985,0.696-3.566,2.305-4.168,4.397l-16.286,56.242c-6.998,24.169-4.395,46.493,7.349,62.907c10.801,15.14,28.804,24.022,50.665,25.056l88.277,5.299c2.604,0.129,4.893,1.385,6.297,3.416c1.477,2.142,1.809,4.893,0.923,7.515c-1.385,4.081-5.41,7.164-9.601,7.349l-91.73,5.299c-49.798,2.29-103.473,42.505-122.27,91.564l-6.629,17.319c-1.206,3.134,1.039,6.472,4.354,6.635c0.084,0.004,0.159,0.031,0.244,0.031h315.626c3.766,0,7.127-2.456,8.142-6.075c5.484-19.498,8.402-40.048,8.402-61.301C1148.315,326.889,1046.984,225.558,921.982,225.558z">
                            </path>
                        </svg>`:
            `<svg width="60" height="60" viewBox="0 0 24 24" version="1.1" width="40"
                            data-view-component="true">
                            <path fill="var(--icon-fill-color)"
                                d="M12 1C5.923 1 1 5.923 1 12c0 4.867 3.149 8.979 7.521 10.436.55.096.756-.233.756-.522 0-.262-.013-1.128-.013-2.049-2.764.509-3.479-.674-3.699-1.292-.124-.317-.66-1.293-1.127-1.554-.385-.207-.936-.715-.014-.729.866-.014 1.485.797 1.691 1.128.99 1.663 2.571 1.196 3.204.907.096-.715.385-1.196.701-1.471-2.448-.275-5.005-1.224-5.005-5.432 0-1.196.426-2.186 1.128-2.956-.111-.275-.496-1.402.11-2.915 0 0 .921-.288 3.024 1.128a10.193 10.193 0 0 1 2.75-.371c.936 0 1.871.123 2.75.371 2.104-1.43 3.025-1.128 3.025-1.128.605 1.513.221 2.64.111 2.915.701.77 1.127 1.747 1.127 2.956 0 4.222-2.571 5.157-5.019 5.432.399.344.743 1.004.743 2.035 0 1.471-.014 2.654-.014 3.025 0 .289.206.632.756.522C19.851 20.979 23 16.854 23 12c0-6.077-4.922-11-11-11Z">
                            </path>
                        </svg>`;
        card.innerHTML = `
                    <div class="card-header">
                        <span class="site-url">${escapeHtml(site.url)}</span>
                        <span class="status-badge loading">初始化</span>
                    </div>
                    <div class="card-body">
                        <div style="float:left;margin-right: 12px;">
                            ${card.dataset.svg}
                        </div>
                        <div style="margin-top: 0px; text-align: right;">
                            <div class="info-value">${escapeHtml(site.name)}</div>
                            <button class="visit-btn btn" data-url="${escapeHtml(site.url)}">⇱ 访问</button>
                            <button class="refresh-btn btn" data-url="${escapeHtml(site.url)}">⟳ 重新检测</button>
                        </div>
                    </div>
                
            `;
        grid.appendChild(card);
        // 绑定刷新按钮事件
        const btnRefresh = card.querySelector('.refresh-btn');
        btnRefresh.addEventListener('click', (e) => {
            e.stopPropagation();
            checkSite(site, card);
        });
        const btnVisit = card.querySelector('.visit-btn');
        btnVisit.addEventListener('click', (e) => {
            e.stopPropagation();
            window.open(site.url, '_blank');
        });
        // 开始检测
        checkSite(site, card);
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function (c) {
        return c;
    });
}

// 页面启动渲染
renderSites();

