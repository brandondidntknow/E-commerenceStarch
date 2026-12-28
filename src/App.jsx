import {
  useState,
  useEffect,
  createContext,
  useContext,
  useRef,
  useActionState,
  Children,
} from "react";

import "./App.css";
const products = [
  { id: 1, name: "Compression Shirt", price: 30 },
  { id: 2, name: "Hoodie", price: 45 },
  { id: 3, name: "Sweatpants", price: 35 },
  { id: 4, name: "Tank Top", price: 25 },
];

function ProductList({ productsArray, onAddToCart, onChange, search }) {
  return (
    <>
      <p>{search}</p>
      <input type="text" value={search} onChange={onChange}></input>
      {productsArray.map((product) => (
        <ProductCard
          id={product.id}
          key={product.id}
          name={product.name}
          price={product.price}
          onAddToCart={onAddToCart}
        />
      ))}
    </>
  );
}
function ProductCard({ id, name, price, onAddToCart }) {
  const [count, setCount] = useState(1);

  function increment() {
    setCount((c) => c + 1);
  }

  function decrement() {
    if (count <= 1) {
      return;
    }
    setCount((c) => c - 1);
  }

  const totalPrice = price * count;

  const itemObj = { id: id, name: name, price: price, quantity: count };

  return (
    <div>
      <p>{name}</p>
      <p>${price} per item</p>
      <button disabled={count <= 1} onClick={decrement}>
        {" "}
        -{" "}
      </button>
      <p>{count}</p>
      <button onClick={increment}> + </button>
      <p>Total ${totalPrice} </p>
      <button onClick={() => onAddToCart(itemObj)}> Add to Cart </button>
    </div>
  );
}

function Cart({
  cartArray,
  onRemoveToCart,
  onUpdateToCart,
  totalPrice,
  totalQuantity,
}) {
  if (cartArray.length === 0) {
    return (
      <>
        <p> Your Cart is empty.</p>
      </>
    );
  } else {
    return (
      <>
        {cartArray.map((entry) => (
          <div key={entry.id}>
            <p>
              {" "}
              {entry.name} X {entry.quantity} ${entry.price * entry.quantity}
            </p>
            <button
              onClick={() => onUpdateToCart(entry.id, -1)}
              disabled={entry.quantity === 1}
            >
              -
            </button>
            <button onClick={() => onUpdateToCart(entry.id, 1)}> + </button>
            <button onClick={() => onRemoveToCart(entry.id)}> Remove </button>
          </div>
        ))}

        <p>
          {" "}
          Total Price: {totalPrice} Total Quantity: {totalQuantity}
        </p>
      </>
    );
  }
}

function App() {
  // cart State shared
  const [cart, setCart] = useState([]);

  // total quantity in Cart
  const totalQuantity = cart.reduce((acc, product) => {
    return product.quantity + acc;
  }, 0);

  // total price in Cart
  const totalPrice = cart.reduce(
    (acc, product) => product.price * product.quantity + acc,
    0,
  );

  // controlled input
  const [search, setSearch] = useState("");

  // filtered products for search
  const filterProducts = products.filter(product => {
    const productName = product.name.toLowerCase();
    const searchInput = search.toLowerCase().trim(); // match cases easier 
     return productName.includes(searchInput) // matching condition

  })

  function handleSearchChange(event) {
    const searchText = event.target.value;
    setSearch(searchText);
  }

  // event to handle add cart function
  function handleAddToCart(productInfo) {
    setCart((prev) => {
      if (!prev.some((product) => product.id === productInfo.id)) {
        return [...prev, productInfo];
      } else {
        return prev.map((item) => {
          if (item.id === productInfo.id) {
            return { ...item, quantity: item.quantity + productInfo.quantity };
          }
          return item;
        });
      }
    });
  }

  // remove action cart state shared
  function handleRemoveFromCart(productID) {
    // update cart
    setCart((prev) => {
      // filter the ID
      return prev.filter((item) => item.id !== productID);
    });
  }

  // update action cart state shared
  function handleUpdateQuantity(productID, delta) {
    // update cart
    setCart((prev) => {
      // update matching product else return product
      return prev.map((product) => {
        if (product.id === productID) {
          console.log(product.quantity + delta);

          return {
            ...product,
            quantity: Math.max(1, product.quantity + delta),
          }; // add delta to quantity of that object
        }
        return product;
      });
    });
  }
  return (
    <>
      <Cart
        cartArray={cart}
        onRemoveToCart={handleRemoveFromCart}
        onUpdateToCart={handleUpdateQuantity}
        totalPrice={totalPrice}
        totalQuantity={totalQuantity}
      />

      <ProductList
        productsArray={filterProducts}
        onAddToCart={handleAddToCart}
        onChange={handleSearchChange}
        search={search}
      />
    </>
  );
}

export default App;
