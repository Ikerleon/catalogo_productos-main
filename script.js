const products = [
  {
    name: "Basta ancha",
    price: 19.99,
    image: "img/ropa1.jpeg"
  },
  {
    name: "Pantalon oscuro",
    price: 49.99,
    image: "img/ropa2.jpeg"
  },
  {
    name: "Pantalon con brillos",
    price: 14.99,
    image: "img/ropa3.jpeg"
  },
  {
    name: "Pantalon claro",
    price: 14.99,
    image: "img/ropa4.jpeg"
  }
];

const container = document.getElementById('product-list');
const cartList = document.getElementById('cart');
const cart = [];
let ppButton = null;

function updateCart() {
  cartList.innerHTML = "";
  let total = 0;
  
  cart.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.name} - $${item.price.toFixed(2)}`;
    cartList.appendChild(li);
    total += item.price;
  });
  
  // Actualizar el total mostrado
  const cartTotal = document.getElementById('cart-total');
  if (cartTotal) {
    cartTotal.textContent = total.toFixed(2);
  }
  
  // Inicializar la cajita de pago si hay productos en el carrito
  if (cart.length > 0) {
    initPaymentBox(total);
  } else {
    // Si no hay productos, limpiamos el área de pago
    const ppButtonContainer = document.getElementById('pp-button');
    if (ppButtonContainer) {
      ppButtonContainer.innerHTML = '';
    }
  }
}

// Mostrar productos en la página
products.forEach(product => {
  const card = document.createElement('div');
  card.className = 'card';

  card.innerHTML = `
    <img src="${product.image}" alt="${product.name}">
    <h2>${product.name}</h2>
    <p>Precio: $${product.price.toFixed(2)}</p>
    <button>Añadir al carrito</button>
  `;

  const button = card.querySelector('button');
  button.addEventListener('click', () => {
    cart.push(product);
    updateCart();
  });

  container.appendChild(card);
});

// Función para inicializar la cajita de pago de PayPhone
function initPaymentBox(total) {
  // Convertir el total a centavos (PayPhone trabaja con centavos)
  const amountInCents = Math.round(total * 100);
  
  // Guardar el total en localStorage para recuperarlo en la página de confirmación
  localStorage.setItem('lastTransactionAmount', total.toFixed(2));
  
  // ID único para cada transacción
  const transactionId = `TRX_${Date.now()}`;
  
  // Guardar también el ID de transacción para referencia
  localStorage.setItem('lastTransactionId', transactionId);
  
  // Limpiar el contenedor antes de crear un nuevo botón
  document.getElementById('pp-button').innerHTML = '';
  
  // Verificar si la librería se ha cargado correctamente
  if (window.PPaymentButtonBox) {
    ppButton = new window.PPaymentButtonBox({
      token: 'HPofqPSe5_4VCS_lOpwNwBUmqJAlT-3mkrWbR1STNsEC3dlTTTgUZBRsRbuNcgl167FoKkcvhTx1Smd5Fo2ZSZnXDshM87v1Xry3uuKBueThazsIrVfU4hzeaQqjb2dpP4ebD22DDAhDHAAXB3P-L3oFVxF9amHtbZMcFqY_Qq8noa5vPa81_FpEN9NGqEqAi7erGSk63MatDs2EGAnoXX9lJH4nkQxUt9QE6aq1yJzyvmIFAIzm2m3Cg5-iJ9cNU0W82Hw54X9EqkLrIx5igWApnB2AgAveMPfYv1xdHwspkR74OuL6AK8yDrgAQ1adAVSCuFOnkXLNwdkVbrSWQxVLoVs',
      clientTransactionId: transactionId,
      amount: amountInCents,
      amountWithoutTax: amountInCents,
      amountWithTax: 0,                 
      tax: 0,                           
      service: 0,
      tip: 0,
      currency: "USD",
      storeId: "9953e579-4503-4c58-9055-45ba166489fa",
      reference: `Compra en tienda - ${transactionId}`,
      lang: "es",
      defaultMethod: "card",
      timeZone: -5,
      
      // Eventos y callbacks
      onSuccessfulPayment: function(response) {
        showPaymentMessage('¡Pago exitoso! Gracias por tu compra.', 'success');
        cart.length = 0; // Vaciar carrito
        updateCart();
      },
      onCancelledPayment: function(response) {
        showPaymentMessage('Pago cancelado', 'info');
      },
      onFailurePayment: function(error) {
        showPaymentMessage('Error en el pago: ' + error.message, 'error');
      }
    });
    
    // Renderizar el botón en el contenedor
    ppButton.render("pp-button");
  } else {
    console.error("La librería PayPhone no está disponible");
    showPaymentMessage("Error al cargar el botón de pago. Intente más tarde.", "error");
  }
}

// Función para mostrar mensajes de respuesta de pago
function showPaymentMessage(message, type) {
  const paymentResponse = document.getElementById('payment-response');
  if (paymentResponse) {
    paymentResponse.textContent = message;
    paymentResponse.style.display = 'block';
    paymentResponse.className = `payment-response ${type}`;
    
    // Ocultar el mensaje después de 5 segundos
    setTimeout(() => {
      paymentResponse.style.display = 'none';
    }, 5000);
  }
}

// Verificar que la librería de PayPhone se cargue correctamente
document.addEventListener('DOMContentLoaded', function() {
  // Esperar un tiempo para que el módulo de PayPhone se cargue completamente
  setTimeout(() => {
    if (!window.PPaymentButtonBox) {
      console.error('No se pudo cargar la librería de PayPhone');
    } else {
      console.log('PayPhone cargado correctamente');
    }
  }, 1000);
});
