/**
 * Empty function REQUIRED by task
 */
function onsubmit() {}

/**
 * Main render function
 * All markup, styles, logic are created here
 */
function renderPaymentPage(cartSumm) {
  /* ========================
     Helpers
  ======================== */
  const onlyDigits = (v) => String(v || "").replace(/\D/g, "");
  const formatCard = (v) =>
    onlyDigits(v)
      .slice(0, 19)
      .replace(/(.{4})/g, "$1 ")
      .trim();
  const formatExpiry = (v) => {
    const d = onlyDigits(v).slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  };
  const euro = (v) => `${Number(v).toFixed(2).replace(".", ",")} €`;

  function luhnCheck(num) {
    const digits = onlyDigits(num);
    let sum = 0,
      alt = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = Number(digits[i]);
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0 && digits.length >= 12;
  }

  function validExpiry(v) {
    const m = v.match(/^(\d{2})\/(\d{2})$/);
    if (!m) return false;
    const mm = +m[1],
      yy = +m[2];
    if (mm < 1 || mm > 12) return false;
    const now = new Date();
    const cy = now.getFullYear() % 100;
    const cm = now.getMonth() + 1;
    return yy > cy || (yy === cy && mm >= cm);
  }

  /* ========================
     Reset page
  ======================== */
  document.body.innerHTML = "";
  document.body.style.margin = "0";

  /* ========================
     Styles (INLINE)
  ======================== */
  const style = document.createElement("style");
    style.textContent = `
    body {
        background: #f2f4f7;
        font-family: Arial, sans-serif;
        box-sizing: border-box;
        height: 100dvh;
    }

    body > div {
        height: 100%;
        display: flex;
        flex-direction: column;
    }

    .top {
        background: #0b2f5b;
        color: #fff;
        height: 56px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
    }

    .wrap {
        display: flex;
        justify-content: center;
        gap: 20px;
        padding: 40px;
        flex-wrap: wrap;
        align-items: flex-start;
    }

    .box {
        background: #fff;
        border: 1px solid #e1e5eb;
        padding: 16px;
        width: 260px;
    }

    .box h3 {
        font-size: 13px;
        text-align: center;
        padding: 0 0 10px 0;
        margin: 0;
    }

    .text-blue {
        color: blue;
    }

    .row {
        font-size: 11px;
        display: flex;
        justify-content: space-between;
        padding: 10px 0;
    }

    .row > strong {
        max-width: 80px;
    }

    .amount {
        font-weight: 700;
    }

    .border-bottom {
        border-bottom: 1px solid #e6e9ef;
    }

    .pay {
        width: 460px;
    }

    input {
        width: 100%;
        height: 45px;
        padding: 6px 10px 6px 40px;
        margin-bottom: 10px;
        box-sizing: border-box;
    }

    input[type="checkbox"] {
        width: auto;
        height: auto;
        padding: 0;
        margin-right: 6px;
    }

    .field {
        position: relative;
        width: 100%;
        margin-bottom: 10px;
    }

    .field-wrapper {
        display: flex;
        gap: 10px;
    }

    @media (max-width: 448px) {
        .field-wrapper {
        flex-direction: column;
        gap: 0;
        }

        input {
        height: 40px;
        }
    }

    button {
        height: 34px;
        width: 50%;
        transition: transform 0.3s ease;
    }
    button:hover {
        transform: scale(1.05);
    }
    .actions {
        display: flex;
        gap: 10px;
        margin-top: 10px;
    }

    .payBtn {
        background: #d7dde6;
        border: none;
        cursor: not-allowed;
    }

    .payBtn.active {
        background: #e6eef9;
        cursor: pointer;
    }

    .error {
        border: 1px solid red;
    }

    .hint {
        font-size: 11px;
        color: #666;
        display: flex;
        align-items: flex-start;
        gap: 6px;
    }

    .card-logos {
        display: flex;
        gap: 6px;
        align-items: center;
    }

    .card-logo {
        width: 36px;
        height: 22px;
        border-radius: 3px;
        border: 1px solid #d0d5dd;
        background: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        font-weight: bold;
    }

    .visa {
        background: linear-gradient(90deg, #1a4fd7, #0a2a6b);
        color: #fff;
    }

    .mc {
        background: linear-gradient(90deg, #ff5a3d, #ffb020);
        color: #fff;
    }

    .amex {
        background: linear-gradient(90deg, #0aa6c2, #0f6bd6);
        color: #fff;
    }

    .descRow {
        align-items: flex-start;
    }

    .descVal {
        min-width: 0;
        width: 110px;
        text-align: right;
        line-height: 1.2;

        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;

        overflow-wrap: anywhere;
        word-break: normal;
        overflow: hidden;
    }

    .payHeader {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-bottom: 10px;
    }

    form {
        padding: 8%;
    }

    .field .icon {
        position: absolute;
        left: 12px;
        top: 40%;
        transform: translateY(-50%);
        pointer-events: none;
        display: flex;
        align-items: center;
    }

    .cancelBtn {
        background: #ffffff;
        border: 1px solid #d0d5dd;
        color: #333;
        cursor: pointer;
        box-shadow: 0 5px 5px rgb(16 24 40 / 0.05);
    }

    .footer {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        font-size: 11px;
        margin-top: auto;
        padding: 10px 0;
        flex-direction: column;
    }

    .footer-logoes {
        width: 100%;
        padding: 10px 0;
        background: #e9ecef;
        justify-content: center;
        display: flex;
        gap: 10px;
    }

    .id-check {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    `;

  document.head.appendChild(style);

  /* ========================
     Markup
  ======================== */
  const root = document.createElement("div");
  root.innerHTML = `
    <div class="top">BBVA</div>

    <div class="wrap">
    <div class="box">
        <h3 class="border-bottom">Datos de la operación</h3>

        <strong class="row border-bottom">
            <span class="text-blue">IMPORTE</span>
            <span class="amount">${euro(cartSumm)}</span>
        </strong>

        <div class="row">
        <strong>Comercio</strong>
        <i>Pinkork (ESPAÑA)</i>
        </div>

        <div class="row border-bottom">
        <strong>Terminal</strong>
        <i>358242410-1</i>
        </div>

        <div class="row">
        <strong>Pedido</strong>
        <i>000946172424</i>
        </div>

        <div class="row border-bottom">
        <strong>Fecha</strong>
        <i>12/12/2025 16:48</i>
        </div>

        <div class="row descRow">
        <strong>Descripción producto:</strong>
        <span class="descVal">
            1 Funko Mashle: Magic and Muscles Lemon Irvine 21 Deluxe Edition
            Limited Collectible Figure
        </span>
        </div>
    </div>

    <div class="box pay">
        <div class="payHeader border-bottom">
        <h3>Pagar con Tarjeta</h3>

        <div class="card-logos">
            <div class="card-logo visa">VISA</div>
            <div class="card-logo mc">MC</div>
            <div class="card-logo amex">AMEX</div>
        </div>
        </div>

        <form id="form">
        <div class="field-wrapper">
            <div class="field">
            <span class="icon">💳</span>
            <input
                id="card"
                placeholder="Número de tarjeta"
                autocomplete="cc-number"
            />
            </div>
        </div>

        <div class="field-wrapper">
            <div class="field">
            <input id="exp" placeholder="Caducidad" />
            <span class="icon">📅</span>
            </div>

            <div class="field">
            <input id="cvv" placeholder="CVV" />
            <span class="icon">🔒</span>
            </div>
        </div>

        <label class="hint">
            <input type="checkbox" />
            <div >
                <strong>Recordar esta tarjeta </strong>como método de pago en este dispositivo/navegador.
                <br>
                Al seleccionar esta opción, consiente el uso de cookies propias para esta finalidad.
                Puede consultar la Política de Cookies completa <a href="#">aquí</a>.
            </div>
        </label>

        <div class="actions">
            <button type="button" id="cancel" class="cancelBtn">Cancelar</button>
            <button type="submit" class="payBtn" id="pay" disabled>
            Pagar
            </button>
        </div>
        </form>
    </div>
    </div>

    <div class="footer">
        <div class="footer-logoes">
            <div class="card-logo visa">VISA</div>
            <div class="card-logo mc">MC</div>
            <div class="id-check">| ID Check</div>
        </div>
        <strong>Powered by Redsys</strong>
    </div>
  `;
  document.body.appendChild(root);

  /* ========================
     Logic & Handlers
  ======================== */
  const card = document.getElementById("card");
  const exp = document.getElementById("exp");
  const cvv = document.getElementById("cvv");
  const pay = document.getElementById("pay");
  const cancel = document.getElementById("cancel");

  function validate() {
    const ok =
      luhnCheck(card.value) &&
      validExpiry(exp.value) &&
      /^\d{3,4}$/.test(cvv.value);

    pay.disabled = !ok;
    pay.classList.toggle("active", ok);
    return ok;
  }

  card.addEventListener("input", () => {
    card.value = formatCard(card.value);
    card.classList.toggle("error", !luhnCheck(card.value));
    validate();
  });

  exp.addEventListener("input", () => {
    exp.value = formatExpiry(exp.value);
    exp.classList.toggle("error", !validExpiry(exp.value));
    validate();
  });

  cvv.addEventListener("input", () => {
    cvv.value = onlyDigits(cvv.value).slice(0, 4);
    validate();
  });

  cancel.onclick = () => {
    card.value = exp.value = cvv.value = "";
    pay.disabled = true;
    pay.classList.remove("active");
  };

  document.getElementById("form").onsubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onsubmit(); // REQUIRED empty function
    alert("Payment submitted (demo)");
  };
}


renderPaymentPage(20.8);
