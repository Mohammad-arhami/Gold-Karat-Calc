(function(){
  "use strict";

  function toPersianDigits(s) {
    return String(s).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  }

  function toLatinDigits(s) {
    if (s === null || s === undefined) return "";
    let str = String(s);
    str = str.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    str = str.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    str = str.replace(/[^0-9,.\u066B\u066C\u060C\u00B7\u2022\u00A0\u202F\u2009\s\-]/g, "");
    str = str.replace(/[,\u066B\u066C\u060C\u00B7\u2022]/g, ".");
    str = str.replace(/\.+/g, ".");
    str = str.replace(/^\./, "0.").replace(/\.$/, "");
    str = str.trim();
    str = str.replace(/(\d)\s+(\d)/g, "$1.$2");
    str = str.replace(/\s+/g, "");
    if (str.startsWith(".")) str = "0" + str;
    if (str.endsWith(".")) str = str.slice(0, -1);
    if (!str) return "";
    return str;
  }

  function parseNumber(input) {
    if (input === null || input === undefined) return NaN;
    let str = String(input).trim();
    if (!str) return NaN;
    str = toLatinDigits(str);
    str = str.replace(/,/g, "");
    if (!str) return NaN;
    const firstDot = str.indexOf(".");
    if (firstDot !== -1) {
      const before = str.slice(0, firstDot);
      const after = str.slice(firstDot + 1).replace(/\./g, "");
      str = before + "." + after;
    }
    str = str.replace(/^\./, "0.").replace(/\.$/, "");
    if (!str) return NaN;
    const num = parseFloat(str);
    return isNaN(num) ? NaN : num;
  }

  const state = {
    items: [
      { weight: "10", karat: "750" },
      { weight: "20", karat: "700" }
    ],
    targetKarat: "750"
  };

  const PURE_KARAT = 999;

  const itemsContainer = document.getElementById('itemsContainer');
  const addBtn = document.getElementById('addBtn');
  const totalWeightEl = document.getElementById('totalWeight');
  const totalWeightedEl = document.getElementById('totalWeighted');
  const avgKaratEl = document.getElementById('avgKarat');
  const avgFormulaEl = document.getElementById('avgFormula');
  const targetInput = document.getElementById('targetKarat');
  const resultMessageEl = document.getElementById('resultMessage');

  const detailsBtn = document.getElementById('detailsBtn');
  const themeToggle = document.getElementById('themeToggle');

  const detailsPanel = document.getElementById('detailsPanel');
  const detailsBackdrop = document.getElementById('detailsBackdrop');
  const detailsClose = document.getElementById('detailsClose');
  const detailsRows = document.getElementById('detailsRows');

  function fmt(n, decimals){
    if (!isFinite(n)) return '—';
    const d = (typeof decimals === 'number') ? decimals : 2;
    return Number(n).toLocaleString('fa-IR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: d
    });
  }

  function isValidItem(it){
    const w = parseNumber(it.weight);
    const k = parseNumber(it.karat);
    return !isNaN(w) && w > 0 && !isNaN(k) && k > 0 && k <= 1000;
  }

  function renderItems(){
    itemsContainer.innerHTML = '';
    state.items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'item-row';
      row.dataset.index = index;

      row.innerHTML = `
        <div class="item-label">آبشده ${toPersianDigits(index + 1)}</div>
        <div class="field">
          <label>وزن (گرم)</label>
          <input type="text" inputmode="decimal"
                 data-field="weight" value="${item.weight ?? ''}">
        </div>
        <div class="field">
          <label>عیار</label>
          <input type="text" inputmode="numeric"
                 data-field="karat" value="${item.karat ?? ''}">
        </div>
        <div class="result-box" title="وزن × عیار">
          <span class="rb-label">وزن×عیار</span>
          <span class="rb-value" data-role="rowProduct">—</span>
        </div>
        <button class="btn-delete" type="button" title="حذف" ${state.items.length <= 1 ? 'disabled' : ''}>✕</button>
      `;

      row.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', (e) => {
          const field = e.target.dataset.field;
          state.items[index][field] = e.target.value;
          recalc();
        });
      });

      row.querySelector('.btn-delete').addEventListener('click', () => {
        if (state.items.length <= 1) return;
        state.items.splice(index, 1);
        renderItems();
        recalc();
      });

      itemsContainer.appendChild(row);
    });
  }

  function recalc(){
    const rows = itemsContainer.querySelectorAll('.item-row');
    rows.forEach((row, index) => {
      const it = state.items[index];
      const productEl = row.querySelector('[data-role="rowProduct"]');
      const wInput = row.querySelector('[data-field="weight"]');
      const kInput = row.querySelector('[data-field="karat"]');
      const w = parseNumber(it.weight);
      const k = parseNumber(it.karat);
      const validW = !isNaN(w) && w > 0;
      const validK = !isNaN(k) && k > 0 && k <= 1000;
      const valid = validW && validK;

      wInput.classList.toggle('invalid', (it.weight !== '' && !validW));
      kInput.classList.toggle('invalid', (it.karat !== '' && !validK));

      if (valid) {
        productEl.textContent = fmt(w * k, 0);
        productEl.style.opacity = '1';
      } else {
        productEl.textContent = '—';
        productEl.style.opacity = '.5';
      }
    });

    const validItems = state.items.filter(isValidItem);
    const totalWeight = validItems.reduce((s, it) => s + parseNumber(it.weight), 0);
    const totalWeighted = validItems.reduce((s, it) => s + parseNumber(it.weight) * parseNumber(it.karat), 0);

    totalWeightEl.textContent = fmt(totalWeight, 2) + ' گرم';
    totalWeightedEl.textContent = fmt(totalWeighted, 0);

    if (totalWeight > 0) {
      const avg = totalWeighted / totalWeight;
      avgKaratEl.textContent = fmt(avg, 2);
      avgFormulaEl.textContent = `(${fmt(totalWeighted, 0)} ÷ ${fmt(totalWeight, 2)})`;
      updateResult(avg, totalWeight);
      updateDetails(avg, totalWeight, totalWeighted);
    } else {
      avgKaratEl.textContent = '—';
      avgFormulaEl.textContent = '';
      setMessage('white', 'اطلاعات را وارد کنید…');
      detailsRows.innerHTML = '<div class="details-row"><span class="dr-label">داده‌ای برای نمایش نیست</span></div>';
    }
  }

  function updateResult(avgKarat, totalWeight){

    const target = parseNumber(state.targetKarat);

    if (isNaN(target) || !(target > 0 && target <= 1000)) {
      setMessage('white', 'عیار هدف معتبر نیست');
      return;
    }
    
    const diff = target - avgKarat;

    // ۳. اگر هدف ۹۹۹ است (مخرج صفر)
    if (target === PURE_KARAT) {
        setMessage('red',
        `<span class="amount">ممکن نیست</span>` +
        `<span class="sub">برای ۹۹۹ همه‌ی مواد باید ۹۹۹ باشند</span>`
        );
        return;
    }

    // ۳. اگر هدف ۹۹۹ است (مخرج صفر)
    if (target === PURE_KARAT) {
        setMessage('white',
        `<span class="amount">ممکن نیست</span>` +
        `<span class="sub">برای ۹۹۹ همه‌ی مواد باید ۹۹۹ باشند</span>`
        );
        return;
    }

    if (Math.abs(diff) < 0.01) {
      setMessage('white', 'نیازی به افزودن نیست');
      return;
    }

    if (diff > 0) {
      const denom = PURE_KARAT - target;

      const need = totalWeight * diff / denom;
      setMessage('green',
        `<span class="amount">${fmt(need,2)} گرم</span>` +
        `<span class="sub">طلای خالص ۹۹۹</span>`
      );

      return;
    }

    const need = totalWeight * (avgKarat - target) / target;
    setMessage('gold',
      `<span class="amount">${fmt(need,2)} گرم</span>` +
      `<span class="sub">ناخالصی (نقره/مس)</span>`
    );
  }

  function setMessage(colorClass, html){
    resultMessageEl.className = 'result-side ' + colorClass;
    resultMessageEl.innerHTML = html;
  }

  function updateDetails(avg, totalWeight, totalWeighted){
    const target = parseNumber(state.targetKarat);
    const diff = target - avg;
    let needText = '—';
    let needLabel = '—';
    if (Math.abs(diff) < 0.01){
      needText = '۰'; needLabel = 'نیازی نیست';
    } else if (diff > 0){
      const denom = PURE_KARAT - target;
      if (denom > 0){
        needText = fmt(totalWeight * diff / denom, 2) + ' گرم';
        needLabel = 'طلای ۹۹۹ لازم';
      }
    } else {
      needText = fmt(totalWeight * (avg - target) / target, 2) + ' گرم';
      needLabel = 'ناخالصی لازم';
    }
    detailsRows.innerHTML = `
      <div class="details-row"><span class="dr-label">تعداد آبشده</span><span class="dr-value">${toPersianDigits(state.items.length)}</span></div>
      <div class="details-row"><span class="dr-label">مجموع وزن</span><span class="dr-value">${fmt(totalWeight,2)} گرم</span></div>
      <div class="details-row"><span class="dr-label">مجموع وزن×عیار</span><span class="dr-value">${fmt(totalWeighted,0)}</span></div>
      <div class="details-row"><span class="dr-label">عیار میانگین</span><span class="dr-value" style="color:var(--gold)">${fmt(avg,2)}</span></div>
      <div class="details-row"><span class="dr-label">عیار هدف</span><span class="dr-value">${fmt(target,0)}</span></div>
      <div class="details-row"><span class="dr-label">${needLabel}</span><span class="dr-value" style="color:var(--gold)">${needText}</span></div>
    `;
  }

  /* ============================================================
     Events
     ============================================================ */
  addBtn.addEventListener('click', () => {
    state.items.push({ weight: '', karat: '' });
    renderItems();
    recalc();
    const rows = itemsContainer.querySelectorAll('.item-row');
    const last = rows[rows.length - 1];
    if (last) last.querySelector('[data-field="weight"]').focus();
  });

  targetInput.addEventListener('input', (e) => {
    state.targetKarat = e.target.value;
    recalc();
  });

  // دکمه جزئیات
  detailsBtn.addEventListener('click', () => {
    detailsPanel.classList.add('open');
  });
  detailsClose.addEventListener('click', () => {
    detailsPanel.classList.remove('open');
  });
  detailsBackdrop.addEventListener('click', () => {
    detailsPanel.classList.remove('open');
  });

  // تغییر تم
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
  });

  renderItems();
  recalc();
})();