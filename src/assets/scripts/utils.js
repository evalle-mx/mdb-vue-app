/**
 * resolveTemplate(path)
 * ---------------------
 * Small shared helper for any view using the `v-template-url` directive.
 *
 * The JSON data files store template paths *relative to /public*
 * (e.g. "templates/reply/tab1-item1.html"). This prepends Vite's
 * `import.meta.env.BASE_URL` so the fetch inside the directive resolves
 * correctly whether the site is hosted at a domain root or a sub-path
 * (see vite.config.js `base` option).
 *
 * Centralized here instead of being redefined in every component
 * (CommonReply.vue, Macros.vue, etc.) that needs it.
 */
export function resolveTemplate(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function formatStndCurrentDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function resolveTemplateVariables(template) {
  return template.replace(/\{\{CURRENT_DATE\}\}/g, formatStndCurrentDate());
}

function parseExchangeAmount(value) {
  const normalizedValue = value.replace(/,/g, "").trim();
  return normalizedValue ? Number(normalizedValue) : Number.NaN;
}

function formatExchangeAmountValue(value, minimumFractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits,
    maximumFractionDigits: 20,
  }).format(value);
}

export function formatExchangeAmount() {
  const amountEl = document.getElementById("amount");
  const amount = parseExchangeAmount(amountEl.value);

  if (amountEl.value && Number.isFinite(amount)) {
    amountEl.value = formatExchangeAmountValue(amount);
  }
}

export function calculateExchange() {
  //console.log("calculateExchange called");
  const amountStr = document.getElementById('amount').value;
    const exchRateStr = document.getElementById('exchRate').value;
    const calculatedEl = document.getElementById('calculated');
    const msgEl = document.getElementById('converterMsg');

    // Clear messages if inputs are empty
    if (!amountStr || !exchRateStr) {
      calculatedEl.value = '';
      setConvMess('', 'danger'); // Clear any existing messages
      return;
    }

    const amount = parseExchangeAmount(amountStr);
    const exchRate = parseFloat(exchRateStr);

    // Error handling
    if (!Number.isFinite(amount) || !Number.isFinite(exchRate)) {
      calculatedEl.value = '';
      setConvMess('Error: Enter valid numbers!', 'danger');
      return;
    }

    if (exchRate === 0) {
      calculatedEl.value = '';
      setConvMess('Error: Exchange rate cannot be zero!', 'danger');
      return;
    }
    
    if (amount < 0 || exchRate < 0) {
      calculatedEl.value = '';
      // msgEl.textContent = 'Error: Values must be positive numbers!';
      // msgEl.className = 'mt-2 small fw-bold text-danger';
      setConvMess('Error: Values must be positive numbers!', 'danger');
      return;
    }

    // Calculation (Amount / Exchange Rate)
    const result = amount / exchRate;
    
    // Formatting to avoid extremely long decimals
    calculatedEl.value = formatExchangeAmountValue(
      result,
      Number.isInteger(result) ? 0 : 2,
    );

    // Success Message
    // msgEl.textContent = 'Success: Amount calculated.';
    // msgEl.className = 'mt-2 small fw-bold text-success';
    setConvMess('Success: Amount calculated.', 'success');
}

export function copyToClipboard() {
  //console.log("copyToClipboard called");
  const calculatedEl = document.getElementById('calculated');
    const msgEl = document.getElementById('converterMsg');
    const valueToCopy = calculatedEl.value.replace(/,/g, "");

    if (!valueToCopy) {
      // msgEl.textContent = 'Error: Nothing to copy yet!';
      // msgEl.className = 'mt-2 small fw-bold text-danger';
      setConvMess('Error: Nothing to copy yet!', 'danger');
      return;
    }

    // Modern Clipboard API with a fallback
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(valueToCopy).then(showCopiedMessage);
    } else {
      // Fallback for older browsers or non-secure contexts
      const copyInput = document.createElement("textarea");
      copyInput.value = valueToCopy;
      copyInput.style.position = "fixed";
      copyInput.style.opacity = "0";
      document.body.appendChild(copyInput);
      copyInput.select();
      try {
        document.execCommand('copy');
        showCopiedMessage();
      } catch (err) {
        // msgEl.textContent = 'Error: Failed to copy.';
        // msgEl.className = 'mt-2 small fw-bold text-danger';
        setConvMess('Error: Failed to copy.', 'danger');
      } finally {
        copyInput.remove();
      }
    }
    
    function showCopiedMessage() {
      msgEl.textContent = 'Copied to clipboard!';
      msgEl.className = 'mt-2 small fw-bold text-primary';
      
      // Revert back to success message after 2 seconds
      setTimeout(() => {
        if (msgEl.textContent === 'Copied to clipboard!') {
          // msgEl.textContent = 'Success: Amount calculated.';
          // msgEl.className = 'mt-2 small fw-bold text-success';
          setConvMess('Success: Amount calculated.', 'success');
        }
      }, 2000);
    }
}

export function reverseConvert() {
  console.log("reverseConvert called");
  const amountStr = document.getElementById('amount');
  const exchRateStr = document.getElementById('exchRate');
  const calculatedEl = document.getElementById('calculated');
   
  const amount = parseExchangeAmount(amountStr.value);
  const exchRate = parseFloat(exchRateStr.value);
  const calculated = parseExchangeAmount(calculatedEl.value);

  console.log(`amount: ${amount}, exchRate: ${exchRate}, calculated: ${calculated}`);

  if (isNaN(amount) || isNaN(exchRate) || isNaN(calculated)) {
    console.error("Invalid input values. Please ensure all fields are filled with valid numbers.");
    // msgEl.textContent = 'Error:  Please ensure all fields are filled with valid numbers.';
    //     msgEl.className = 'mt-2 small fw-bold text-danger';
    setConvMess('Error:  Please ensure all fields are filled with valid numbers.', 'danger');
    return;
  }

  const invExchRate = 1/exchRate;
  console.log(`invExchRate: ${invExchRate}`);

  calculatedEl.value = formatExchangeAmountValue(amount);
  exchRateStr.value =  invExchRate
  amountStr.value = formatExchangeAmountValue(calculated);


  // const msgEl = document.getElementById('converterMsg');
  //  msgEl.textContent = 'Inverted Values!.';
  //         msgEl.className = 'mt-2 small fw-bold text-warning';
  setConvMess('Inverted Values!.', 'warning');
}

export function clearExchangeForm() {
  console.log("clearExchangeForm called");
  const amountStr = document.getElementById('amount');
  const exchRateStr = document.getElementById('exchRate');
  const calculatedEl = document.getElementById('calculated');
  const msgEl = document.getElementById('converterMsg');

  amountStr.value = '';
  exchRateStr.value = '';
  calculatedEl.value = '';
  setConvMess('', 'success'); // Clear any existing messages
}

function setConvMess(msg, type) {
  const msgEl = document.getElementById('converterMsg');
  msgEl.textContent = msg;
  msgEl.className = `mt-2 small fw-bold text-${type}`;
}

export function genRdmCode() {
  alert("Generating random code...");
  let rdmCode = genCodeFromPattern("AB01X2"); //XX00X0
  document.getElementById("rdmCode").innerHTML = rdmCode;
  copyText(document.getElementById("div-mfa"));
}
