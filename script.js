const products = [
  {
    id: 1,
    name: "Stylish T-Shirt",
    price: 29.99,
    image: "https://media.istockphoto.com/id/2214460767/photo/man-in-grey-t-shirt-closeup-collage-of-photos-on-white-background-mockup-for-design.jpg?s=612x612&w=0&k=20&c=SvQbyhZJAszQszi6AzHdwnJf5VYJBe7C6b15Mw9X8ng=",
  },
  {
    id: 2,
    name: "Modern Watch",
    price: 149.99,
    image: "https://media.istockphoto.com/id/1180244659/photo/luxury-watch-isolated-on-white-background-with-clipping-path-for-artwork-or-design-black.jpg?s=612x612&w=0&k=20&c=yeFNfkQmcVV9BTUlZO8vY_oLOQgDAt23LfCbF1e3fbI=",
  },
  {
    id: 3,
    name: "Leather Backpack",
    price: 89.99,
    image: "https://media.istockphoto.com/id/1318603183/photo/stylish-urban-backpack-on-white-table-in-room.jpg?s=612x612&w=is&k=20&c=dhSRvLMfMDi05MtV-Bjs55GdnsJCYBp9Xu6pvE1ybBU=",
  },
  {
    id: 4,
    name: "Classic Sunglasses",
    price: 49.99,
    image: "https://media.istockphoto.com/id/526847724/photo/mens-sunglasses.jpg?s=612x612&w=is&k=20&c=c4kXRmd_U7oYsl7gZLi7KPjevARC-kjObgojeUDrThY=",
  }
];

const productList = document.getElementById("product-list");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const itemCountText = document.getElementById("item-count-text");
const subtotalElem = document.getElementById("subtotal");
const totalElem = document.getElementById("total");
const shippingElem = document.getElementById("shipping");
const cartPanel = document.querySelector(".cart");
const cartIcon = document.querySelector(".cart-icon");
const closeCartBtn = document.getElementById("close-cart");

let cart = [];
const shipping = 5;
shippingElem.textContent = shipping.toFixed(2);

function displayProducts(){
  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "product";
    card.innerHTML = `
      <div class="imgwrap"><img src="${p.image}"></div>
      <h3>${p.name}</h3>
      <p class="muted">${p.description || ""}</p>
      <div class="row">
        <div class="price">$${p.price.toFixed(2)}</div>
        <button onclick="addToCart(${p.id})">Add</button>
      </div>
    `;
    productList.appendChild(card);
  });
}

function addToCart(id){
  const item = cart.find(x => x.id === id);
  if(item) item.quantity++;
  else{
    const p = products.find(x => x.id === id);
    cart.push({...p, quantity:1});
  }
  updateCart();
}

function changeQuantity(id, delta){
  const item = cart.find(x => x.id === id);
  if(!item) return;
  item.quantity += delta;
  if(item.quantity <= 0)
    cart = cart.filter(x=>x.id !== id);
  updateCart();
}

function updateCart(){
  cartItemsContainer.innerHTML = "";
  let subtotal = 0;

  cart.forEach(item => {
    subtotal += item.price * item.quantity;
    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <img src="${item.image}">
      <div class="meta">
        <h4>${item.name}</h4>
        <p>$${item.price.toFixed(2)}</p>
      </div>

      <div class="controls">
        <button onclick="changeQuantity(${item.id},-1)">-</button>
        <div class="qty">${item.quantity}</div>
        <button onclick="changeQuantity(${item.id},1)">+</button>
      </div>
    `;
    cartItemsContainer.appendChild(row);
  });

  subtotalElem.textContent = subtotal.toFixed(2);

// ✅ Shipping is 0 when cart is empty
if (subtotal === 0) {
  shippingElem.textContent = "0.00";
  totalElem.textContent = "0.00";
} else {
  shippingElem.textContent = shipping.toFixed(2);
  totalElem.textContent = (subtotal + shipping).toFixed(2);
}

// ✅ Update cart count + items text
const totalQty = cart.reduce((n, i) => n + i.quantity, 0);
cartCount.textContent = totalQty;
itemCountText.textContent = totalQty === 1 ? "1 item" : `${totalQty} items`;
document.getElementById("checkout-btn").disabled = (subtotal === 0);


}

/* Toggle Cart */
closeCartBtn.addEventListener("click", ()=> cartPanel.style.display = "none");
cartIcon.addEventListener("click", ()=> cartPanel.style.display = "block");

displayProducts();
updateCart();
/* ------------------ PAYMENT SYSTEM ------------------ */

const modal = document.getElementById("modal");
const payOptions = document.getElementById("pay-options");
const payNowBtn = document.getElementById("pay-now");
const closeModalBtn = document.getElementById("close-modal");
const successNotice = document.getElementById("success-notice");

const formCard = document.getElementById("form-card");
const formUpi = document.getElementById("form-upi");
const formCod = document.getElementById("form-cod");

// Open modal
document.getElementById("checkout-btn").addEventListener("click", () => {
  modal.style.display = "flex";
  successNotice.style.display = "none";

  // Reset forms
  formCard.style.display = "none";
  formUpi.style.display = "none";
  formCod.style.display = "none";
});

// Close modal
closeModalBtn.addEventListener("click", () => {
  modal.style.display = "none";
});

// Click outside = close
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

// Show selected form
payOptions.addEventListener("change", (e) => {
  formCard.style.display = "none";
  formUpi.style.display = "none";
  formCod.style.display = "none";

  if (e.target.value === "card") formCard.style.display = "flex";
  if (e.target.value === "upi") formUpi.style.display = "flex";
  if (e.target.value === "cod") formCod.style.display = "flex";
});

// Payment Handler
payNowBtn.addEventListener("click", () => {
  const selected = document.querySelector('input[name="pm"]:checked');
  if (!selected) return alert("Please select a payment method.");

  const method = selected.value;

  // Basic validations
  if (method === "card") {
    if (
      !document.getElementById("card-name").value.trim() ||
      document.getElementById("card-number").value.replace(/\D/g, "").length < 12 ||
      document.getElementById("card-exp").value.length < 4 ||
      document.getElementById("card-cvv").value.length < 3
    ) return alert("Invalid card details.");
  }

  if (method === "upi") {
    if (!document.getElementById("upi-id").value.includes("@"))
      return alert("Enter valid UPI ID.");
  }

  // Simulate processing
  payNowBtn.textContent = "Processing...";
  payNowBtn.disabled = true;

  setTimeout(() => {
    successNotice.style.display = "block";
    payNowBtn.textContent = "Pay";
    payNowBtn.disabled = false;

    // Clear cart
    cart = [];
    updateCart();

    setTimeout(() => {
      modal.style.display = "none";
      successNotice.style.display = "none";
    }, 1000);

  }, 800);
});
