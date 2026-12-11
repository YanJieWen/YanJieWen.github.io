(() => {
    const form = document.querySelector('#news-form');

    if (!form) {
        return;
    }

    const A = window.Academic;
    const $ = id => document.getElementById(id);

    // 重置表单
    function reset() {
        form.reset();

        $('edit-id').value = '';
        $('entry-date').value = new Date().toLocaleDateString('sv-SE');
        $('form-title').textContent = '新增录用信息';
    }

    // 渲染录用动态列表
    function render() {
        $('manage-list').innerHTML =
            A.sorted()
                .map(
                    x => `
                        <article class="news-item">
                            ${A.newsHTML(x)}

                            <div class="actions">
                                <button data-edit="${A.escape(x.id)}">
                                    编辑
                                </button>

                                <button data-delete="${A.escape(x.id)}">
                                    删除
                                </button>
                            </div>
                        </article>
                    `
                )
                .join('') || '<p class="empty">暂无动态。</p>';
    }

    // 保存新增或编辑后的动态
    form.onsubmit = e => {
        e.preventDefault();

        const title = $('entry-title').value.trim();
        const authors = $('entry-authors').value.trim();
        const venue = $('entry-venue').value.trim();
        const url = $('entry-url').value.trim();

        if (!title || !authors || !venue) {
            $('editor-status').textContent =
                '标题、作者信息和期刊 / 会议不能为空。';

            return;
        }

        if (url && !A.safeURL(url)) {
            $('editor-status').textContent =
                '链接仅支持 http 或 https。';

            return;
        }

        const id =
            $('edit-id').value ||
            (
                'news-' +
                Date.now() +
                '-' +
                Math.random().toString(36).slice(2, 7)
            );

        const entry = {
            id,
            date: $('entry-date').value,
            title,
            authors,
            venue,
            summary: $('entry-summary').value.trim(),
            url,
            demo: $('entry-demo').checked
        };

        const rows = A.read().filter(x => x.id !== id);

        rows.push(entry);

        const ok = A.save(rows);

        reset();
        render();

        $('editor-status').textContent = ok
            ? '已保存，主页已同步更新。建议导出数据文件备份。'
            : '已更新当前页面，但浏览器禁止保存。请立即导出数据文件。';
    };

    // 清空表单
    $('cancel-edit').onclick = reset;

    // 编辑或删除录用动态
    $('manage-list').onclick = e => {
        const b = e.target.closest('button');

        if (!b) {
            return;
        }

        const id = b.dataset.edit || b.dataset.delete;
        const x = A.read().find(x => x.id === id);

        if (!x) {
            return;
        }

        if (b.dataset.delete) {
            const confirmed = confirm(
                '删除这条录用动态？可通过重新导入原始数据文件恢复。'
            );

            if (!confirmed) {
                return;
            }

            A.save(A.read().filter(x => x.id !== id));

            if ($('edit-id').value === id) {
                reset();
            }

            render();
        } else {
            $('edit-id').value = x.id;

            const fields = [
                'date',
                'title',
                'authors',
                'venue',
                'summary',
                'url'
            ];

            for (const key of fields) {
                $('entry-' + key).value = x[key] || '';
            }

            $('entry-demo').checked = !!x.demo;
            $('form-title').textContent = '编辑录用信息';

            $('entry-title').focus();
        }
    };

    // 导出录用动态数据文件
    $('export-news').onclick = () => {
        const data =
            '// Academic homepage acceptance news\n' +
            'window.ACADEMIC_NEWS = ' +
            JSON.stringify(A.sorted(), null, 2) +
            ';\n';

        const blob = new Blob(
            [data],
            {
                type: 'text/javascript;charset=utf-8'
            }
        );

        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');

        a.href = u;
        a.download = 'news.js';
        a.click();

        setTimeout(() => {
            URL.revokeObjectURL(u);
        }, 1000);

        $('editor-status').textContent =
            '已导出，请将下载文件替换到项目 data/news.js。';
    };

    // 检查浏览器本地存储是否可用
    try {
        localStorage.setItem('__academic_test', '1');
        localStorage.removeItem('__academic_test');

        $('storage-note').textContent =
            '浏览器本地保存可用。直接打开文件时，各浏览器的共享存储行为可能不同，建议使用本地预览。';
    } catch {
        $('storage-note').textContent =
            '浏览器本地保存不可用，请使用导出功能保存修改。';
    }

    // 监听其他页面的本地存储更新
    window.addEventListener('storage', render);

    // 初始化页面
    reset();
    render();
})();