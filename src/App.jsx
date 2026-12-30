import { useState, useEffect } from "react";
import { Routes, Route, Link, useParams } from "react-router";
import "./App.css";
import { Form } from "react-router";
const products = [
  { id: 1, name: "Compression Shirt", price: 30 },
  { id: 2, name: "Hoodie", price: 45 },
  { id: 3, name: "Sweatpants", price: 35 },
  { id: 4, name: "Tank Top", price: 25 },
];
// Product List
function ProductList({
  productsArray,
  onAddToCart,
  onChange,
  search,
  maxPrice,
  onPrice,
  onSort,
  sort,
}) {
  return (
    <>
      <select value={sort} onChange={onSort}>
        <option value="default"> Default </option>
        <option value="asc"> Ascending</option>
        <option value="desc"> descending </option>
      </select>
      <p>
        {search}{" "}
        {productsArray.length !== 0
          ? `Matching Products: ${productsArray.length}`
          : "No Products Found"}
      </p>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        onChange={onPrice}
        value={maxPrice}
      />{" "}
      <p>Max : {maxPrice}</p>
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
// Product Card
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
      <Link to={`/product/${id}`}>Product Name: {name}</Link>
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
// Cart component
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
// nav BAR
function NavBar({ totalQuantity }) {
  return (
    <nav>
      <Link to="/"> Home </Link>
      <Link to="/cart"> Cart {totalQuantity}</Link>
    </nav>
  );
}

// Product Details
function ProductDetails({ productArray, onAddToCart }) {
  const { id } = useParams();
  const product = productArray.find((product) => product.id === Number(id));

  const [quantity, setQuantity] = useState(1);

  function decrement() {
    setQuantity((prev) => {
      if (prev <= 1) {
        return prev;
      }
      return prev - 1;
    });
  }

  function increment() {
    setQuantity((prev) => prev + 1);
  }

  if (!product) {
    return <h1>Product Not Found</h1>;
  }

  const subTotal = quantity * product.price;

  return (
    <>
      <h1>Name: {product.name}</h1>
      <p> Price: ${product.price}</p>
      <p>ID :{id}</p>
      <p> Quantity : {quantity} </p>
      <p> SubTotal: {subTotal}</p>
      <Link to="/">Home</Link>
      <button onClick={decrement} disabled={quantity <= 1}>
        {" "}
        -{" "}
      </button>
      <button onClick={increment}> + </button>
      <button onClick={() => onAddToCart({ ...product, quantity: quantity })}>
        Add to Cart
      </button>
    </>
  );
}
function App() {
  // cart State shared
  const [cart, setCart] = useState(() => {
    try {
      const cartStorage = localStorage.getItem("Cart");
      const cartArray = JSON.parse(cartStorage);
      return Array.isArray(cartArray) ? cartArray : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("Cart", JSON.stringify(cart));
  }, [cart]);
  // max state
  const [maxPrice, setPrice] = useState(50);
  // controlled input state
  const [search, setSearch] = useState("");
  // state for sorting options
  const [sort, setSort] = useState("default");

  // total quantity in Cart
  const totalQuantity = cart.reduce((acc, product) => {
    return product.quantity + acc;
  }, 0);

  // total price in Cart
  const totalPrice = cart.reduce(
    (acc, product) => product.price * product.quantity + acc,
    0,
  );

  // filtered products for search
  const filterProducts = products.filter((product) => {
    const productName = product.name.toLowerCase();
    const searchInput = search.toLowerCase().trim(); // match cases easier
    return productName.includes(searchInput) && product.price <= maxPrice;
  });

  // HANDLER for sort
  function handleSort(event) {
    const input = event.target.value;
    setSort(input);
  }
  // sorted logic
  const sortedProducts = filterProducts.toSorted((productA, productB) => {
    if (sort === "desc") {
      return productB.price - productA.price;
    }
    if (sort === "asc") {
      return productA.price - productB.price;
    }
    if (sort === "default") {
      return 0;
    }
  });

  // handle max price
  function handleMaxPrice(event) {
    // grab event value
    const input = event.target.value;
    const number = Number(input);
    // update by using state updater set price
    setPrice(number);
  }

  // search change handler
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
      <NavBar totalQuantity={totalQuantity} />
      <Routes>
        <Route
          path="/"
          element={
            <ProductList
              productsArray={sortedProducts}
              onAddToCart={handleAddToCart}
              onChange={handleSearchChange}
              search={search}
              maxPrice={maxPrice}
              onPrice={handleMaxPrice}
              onSort={handleSort}
              sort={sort}
            />
          }
        />

        <Route
          path="/cart"
          element={
            <Cart
              cartArray={cart}
              onRemoveToCart={handleRemoveFromCart}
              onUpdateToCart={handleUpdateQuantity}
              totalPrice={totalPrice}
              totalQuantity={totalQuantity}
            />
          }
        />
        <Route
          path="/product/:id"
          element={
            <ProductDetails
              productArray={products}
              onAddToCart={handleAddToCart}
            />
          }
        />
      </Routes>
    </>
  );
}

export default App;
