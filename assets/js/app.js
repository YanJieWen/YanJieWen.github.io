(() => {
    'use strict';

    const KEY = 'academic-homepage-news-v1';

    // HTML 字符转义
    const escape = s =>
        String(s ?? '').replace(
            /[&<>"']/g,
            c => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[c]
        );

    // 仅允许 HTTP 和 HTTPS 链接
    const safeURL = s => {
        try {
            const u = new URL(s);

            return ['https:', 'http:'].includes(u.protocol)
                ? u.href
                : '';
        } catch {
            return '';
        }
    };

    // 验证录用动态的数据结构
    const valid = rows =>
        Array.isArray(rows) &&
        rows.every(
            x =>
                x &&
                typeof x.id === 'string' &&
                typeof x.title === 'string' &&
                /^\d{4}-\d{2}-\d{2}$/.test(x.date)
        );

    let memory = null;

    // 读取录用动态
    const read = () => {
        try {
            const cached = localStorage.getItem(KEY);

            if (cached !== null) {
                const rows = JSON.parse(cached);

                if (valid(rows)) {
                    return rows;
                }
            }
        } catch {
            // 本地存储不可用时，使用内存或数据文件。
        }

        return memory ?? window.ACADEMIC_NEWS ?? [];
    };

    // 按日期倒序排列
    const sorted = () =>
        [...read()].sort((a, b) => b.date.localeCompare(a.date));

    // 保存录用动态
    const save = rows => {
        memory = rows;

        let persisted = true;

        try {
            localStorage.setItem(KEY, JSON.stringify(rows));
        } catch {
            persisted = false;
        }

        window.dispatchEvent(new Event('newschange'));

        return persisted;
    };

    // 单条录用动态的 HTML
    const newsHTML = x => `
        <span class="news-date">${escape(x.date)}</span>

        <span class="badge">
            ${x.demo ? '示例数据' : 'Recent Work'}
        </span>

        <h3>${escape(x.title)}</h3>

        <p>
    <span style="color: #03045E; font-weight: bold;">Authors:</span>
    ${escape(x.authors ?? '')}
</p>

        <p>
            <span style="color: #03045E; font-weight: bold;">
                Conference/Journal:
            </span>
            ${escape(x.venue)}
        </p>

        <p><span style="color: #03045E; font-weight: bold;">Contribution:</span> ${escape(x.summary)}</p>

        ${
            safeURL(x.url)
                ? `
                    <a
                        class="text-link"
                        href="${escape(safeURL(x.url))}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        READ MORE
                    </a>
                `
                : ''
        }
    `;

    // 向其他脚本提供公共方法
    window.Academic = {
        read,
        sorted,
        save,
        escape,
        safeURL,
        newsHTML,
        KEY
    };

    // 更新页脚年份
    document.querySelector('#year').textContent =
        new Date().getFullYear();

    // 移动端导航菜单
    const menu = document.querySelector('.menu-toggle');

    menu.addEventListener('click', () => {
        const open = menu.getAttribute('aria-expanded') !== 'true';

        menu.setAttribute('aria-expanded', String(open));
        document.querySelector('nav').classList.toggle('open', open);
    });

    // 录用动态轮播状态
    let slide = 0;
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hover = false;
    let focus = false;

    const latest = document.querySelector('#latest-news');

    // 渲染录用动态列表及首页轮播
    function renderNews() {
        const rows = sorted();
        const all = document.querySelector('#all-news');

        if (all) {
            all.innerHTML = rows.length
                ? rows
                    .map(
                        x => `
                            <article class="news-item">
                                ${newsHTML(x)}
                            </article>
                        `
                    )
                    .join('')
                : '<p class="empty">暂无录用动态。</p>';
        }

        if (latest) {
            slide = rows.length ? slide % rows.length : 0;

            latest.innerHTML = rows.length
                ? newsHTML(rows[slide])
                : `
                    <p class="empty">
                        暂无录用动态，可在维护页面添加。
                    </p>
                `;

            document.querySelector('#news-counter').textContent =
                rows.length
                    ? `${slide + 1} / ${rows.length}`
                    : '0 / 0';

            document.querySelector('#news-toggle').textContent =
                paused ? 'BEGIN' : 'STOP';

            for (const id of ['news-prev', 'news-next', 'news-toggle']) {
                document.getElementById(id).disabled = rows.length < 2;
            }

            const note = document.querySelector('.news-section > .muted');

            // note.textContent = rows.some(x => x.demo)
            //     ? '包含演示数据，标为“示例数据”的条目非真实论文录用记录。'
            //     : '按录用日期排序；最新消息优先展示。';
        }
    }

    // 绑定轮播操作
    if (latest) {
        document.querySelector('#news-prev').onclick = () => {
            const n = sorted().length;

            slide = (slide - 1 + n) % Math.max(n, 1);
            renderNews();
        };

        document.querySelector('#news-next').onclick = () => {
            slide++;
            renderNews();
        };

        document.querySelector('#news-toggle').onclick = () => {
            paused = !paused;
            renderNews();
        };

        const box = document.querySelector('.news-feature');

        box.onmouseenter = () => {
            hover = true;
        };

        box.onmouseleave = () => {
            hover = false;
        };

        box.addEventListener('focusin', () => {
            focus = true;
        });

        box.addEventListener('focusout', e => {
            focus = box.contains(e.relatedTarget);
        });

        // 每 6 秒切换一次
        setInterval(() => {
            if (
                !paused &&
                !hover &&
                !focus &&
                !document.hidden &&
                sorted().length > 1
            ) {
                slide++;
                renderNews();
            }
        }, 6000);
    }

    // 监听其他页面对本地存储的更新
    window.addEventListener('storage', e => {
        if (e.key === KEY) {
            renderNews();
        }
    });

    // 监听当前页面的数据更新
    window.addEventListener('newschange', renderNews);

    renderNews();

    // 单篇论文的 HTML
    const paperHTML = p => `
        <article class="publication">
            <div class="pub-year">${escape(p.year)}</div>

            <div>
                <h3>${escape(p.title)}</h3>
                <p>${escape(p.authors)}</p>
                <p>${escape(p.venue)}</p>

                <details>
                    <summary>Summary</summary>
                    <p>${escape(p.abstract)}</p>
                </details>

                ${
                    safeURL(p.url)
                        ? `
                            <a
                                class="text-link"
                                href="${escape(safeURL(p.url))}"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Link to Paper
                            </a>
                        `
                        : ''
                }
            </div>
        </article>
    `;

    const papers = window.ACADEMIC_PUBLICATIONS ?? [];

    // 首页精选论文
    const featured = document.querySelector('#featured-publications');

    if (featured) {
        featured.innerHTML = papers
            .slice(0, 2)
            .map(paperHTML)
            .join('');
    }

    // 论文列表检索与主题筛选
    const list = document.querySelector('#publication-list');

    if (list) {
        const search = document.querySelector('#paper-search');
        const topic = document.querySelector('#paper-topic');

        const initial = new URLSearchParams(location.search).get('topic');

        if ([...topic.options].some(o => o.value === initial)) {
            topic.value = initial;
        }

        const filter = () => {
            const q = search.value.toLowerCase().trim();

            const found = papers.filter(
                p =>
                    (topic.value === 'all' || p.topic === topic.value) &&
                    `${p.title} ${p.authors} ${p.venue}`
                        .toLowerCase()
                        .includes(q)
            );

            list.innerHTML = found.length
                ? found.map(paperHTML).join('')
                : `
                    <p class="empty">
                        未找到匹配论文，请调整关键词或主题。
                    </p>
                `;

            document.querySelector('#paper-count').textContent =
                `All ${found.length} Items`;
        };

        search.oninput = filter;
        topic.onchange = filter;

        filter();
    }
})();