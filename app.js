let tableBody = document.querySelector("#billingTable tbody");

// Service List
const serviceList = [
  "Photocopy",
  "Photo Print",
  "Computer Compose Typing (English)",
  "Computer Compose Typing (Bangla)",
  "Computer Color Print",
  "Computer Black White Print",
  "Laminating",
  "Online Services",
  "Other"
];

// Add Item
function addItem() {
  let row = document.createElement("tr");

  let serviceOptions = serviceList.map(s => `<option value="${s}">${s}</option>`).join("");

  row.innerHTML = `
    <td>
      <select onchange="checkOther(this)">
        ${serviceOptions}
      </select>
      <input type="text" style="display:none;margin-top:5px;" placeholder="Enter service name">
    </td>
    <td contenteditable="true">1</td>
    <td contenteditable="true">0.00</td>
    <td>0.00</td>
    <td><button onclick="removeItem(this)">❌</button></td>
  `;

  tableBody.appendChild(row);
  recalculate();
}

// Show input for Other
function checkOther(select){
  const input = select.nextElementSibling;
  if(select.value === "Other"){
    input.style.display = "block";
    input.addEventListener("input", () => {
      select.setAttribute("data-value", input.value);
    });
  } else {
    input.style.display = "none";
    input.value = "";
    select.setAttribute("data-value", select.value);
  }
}

// Remove Item
function removeItem(btn){
  btn.parentElement.parentElement.remove();
  recalculate();
}

// Recalculate Totals
function recalculate(){
  let rows = tableBody.querySelectorAll("tr");
  let subtotal = 0;

  rows.forEach(row=>{
    let qty = parseFloat(row.cells[1].innerText) || 0;
    let price = parseFloat(row.cells[2].innerText) || 0;
    let total = qty * price;
    row.cells[3].innerText = total.toFixed(2);
    subtotal += total;
  });

  let taxPct = parseFloat(document.getElementById("tax").value) || 0;
  let discount = parseFloat(document.getElementById("discount").value) || 0;

  let taxAmount = subtotal * taxPct / 100;
  let finalTotal = subtotal + taxAmount - discount;

  document.getElementById("subtotal").innerText = "Subtotal: " + subtotal.toFixed(2);
  document.getElementById("taxAmount").innerText = "Tax: " + taxAmount.toFixed(2);
  document.getElementById("discountAmount").innerText = "Discount: " + discount.toFixed(2);
  document.getElementById("total").innerHTML = "<b>Total: " + finalTotal.toFixed(2) + "</b>";
}

// Clear All
function clearAll(){
  tableBody.innerHTML="";
  document.getElementById("customerName").value="";
  document.getElementById("tax").value=0;
  document.getElementById("discount").value=0;
  recalculate();
}

// Print Invoice
function printInvoice(){
  window.print();
}

// Save Bill to Server
function saveBill(){
  let rows = tableBody.querySelectorAll("tr");
  let items = [];

  rows.forEach(row=>{
    let select = row.cells[0].querySelector("select");
    let input = row.cells[0].querySelector("input");
    let description = select.value === "Other" ? input.value : select.value;
    items.push({
      description: description,
      qty: row.cells[1].innerText,
      price: row.cells[2].innerText,
      total: row.cells[3].innerText
    });
  });

  let totalText = document.getElementById("total").innerText;
  let total = parseFloat(totalText.replace("Total:","").trim());

  fetch("http://localhost:3000/api/save-bill",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      customer_name: document.getElementById("customerName").value,
      items: items,
      total: total
    })
  })
  .then(res=>res.json())
  .then(data=>{
    alert("✅ Bill Saved!");
    clearAll();
    viewBills();
    viewTotalSales();
  })
  .catch(err=>console.error(err));
}

// View Bill History
function viewBills(){
  fetch("http://localhost:3000/api/bills")
  .then(res=>res.json())
  .then(data=>{
    let html="<h3>Bill History</h3><ul>";
    data.forEach(bill=>{
      html+=`<li><b>${bill.customer_name}</b> - ${bill.total} Tk [${bill.created_at}]</li>`;
    });
    html+="</ul>";
    document.getElementById("history").innerHTML=html;
  });
}

// View Total Sales
function viewTotalSales(){
  fetch("http://localhost:3000/api/total-sales")
  .then(res=>res.json())
  .then(data=>{
    document.getElementById("sales").innerHTML="<h3>Total Sales: "+(data.total_sales || 0)+" Tk</h3>";
  });
}
