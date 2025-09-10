let products = [];  
let cart = [];      

async function loadProducts() {
  try {
    const response = await fetch('data/products.json');
    products = await response.json();
    displayProducts();
  } catch (error) {
    console.error('Error cargando productos:', error);
  }
}

function displayProducts() {
  const catalog = document.getElementById('catalog');
  catalog.innerHTML = '';

  products.forEach(product => {
    const div = document.createElement('div');
    div.className = 'col-md-3 product-card';
    div.innerHTML = `
      <div class="card h-100 shadow-sm">
      <img src="${product.image}" class="card-img-top" alt="${product.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${product.name}</h5>
          <p class="card-text">${product.description}</p>
          <p class="card-text"><strong>$${product.price}</strong></p>
          <button class="btn btn-primary mt-auto">Agregar al carrito</button>
        </div>
      </div>
    `;

    catalog.appendChild(div);

    const btn = div.querySelector('button');
    btn.addEventListener('click', () => addToCart(product.id));
  });
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const cartItem = cart.find(item => item.id === productId);
  if (cartItem) {
    cartItem.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  updateCart();
}

function updateCart() {
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  const cartCount = document.getElementById('cart-count');

  cartItems.innerHTML = '';
  let total = 0;

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);

    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item d-flex justify-content-between align-items-center mb-2';
    itemDiv.innerHTML = `
      <span>${product.name} - $${product.price}</span>
      <div>
        x <input type="number" min="1" value="${item.qty}" style="width:50px" id="qty-${item.id}">
        <button class="btn btn-sm btn-danger" id="remove-${item.id}">Eliminar</button>
        = $${product.price * item.qty}
      </div>
    `;

    cartItems.appendChild(itemDiv);

    const inputQty = document.getElementById(`qty-${item.id}`);
    inputQty.addEventListener('change', (e) => {
      const newQty = parseInt(e.target.value);
      if (newQty <= 0) {
        cart = cart.filter(ci => ci.id !== item.id);
      } else {
        item.qty = newQty;
      }
      updateCart();
    });

    const btnRemove = document.getElementById(`remove-${item.id}`);
    btnRemove.addEventListener('click', () => {
      cart = cart.filter(ci => ci.id !== item.id);
      updateCart();
    });

    total += product.price * item.qty;
  });

  cartTotal.textContent = total.toFixed(2);
  cartCount.textContent = cart.reduce((acc, item) => acc + item.qty, 0);
}

const cartSection = document.getElementById('cart-section');
const btnViewCart = document.getElementById('btn-view-cart');

btnViewCart.addEventListener('click', () => {
  if (cartSection.style.display === 'none') {
    cartSection.style.display = 'block';
  } else {
    cartSection.style.display = 'none';
  }
});

const btnClearCart = document.getElementById('btn-clear-cart');
btnClearCart.addEventListener('click', () => {
  cart = [];
  updateCart();
  Swal.fire('Carrito vacío', 'Todos los productos se eliminaron del carrito', 'info');
});

const btnCheckout = document.getElementById('btn-checkout');
btnCheckout.addEventListener('click', () => {
  if (cart.length === 0) {
    Swal.fire('Carrito vacío', 'Agrega productos antes de finalizar la compra', 'warning');
    return;
  }
  Swal.fire('Compra realizada', 'Gracias por tu compra!', 'success');
  cart = [];
  updateCart();
});

loadProducts();

