import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {toast} from 'react-toastify';
import { getFoodById } from '../../../services/foodService.js';
import { useCart } from '../../../context/CartContext.jsx';
import './FoodDetails.css';

const FoodDetails = () => {

 const {addToCart} = useCart();
  const {id} = useParams();
    const [data,setData] = useState({});
    const navigate = useNavigate();


    useEffect(()=>{
       const loadFoodDetails = async ()=>{
        try {
            const foodData = await getFoodById(id);
            setData(foodData);
        } catch (error) {
            toast.error('Error displaying the food details.')
            console.log(error);
        }
       }
       loadFoodDetails();
    },[id])

    const handleAddToCart = async () =>{
        const added = await addToCart(data);
        if (added) {
            navigate('/cart');
        }
    }

  return (
    
      <section className="food-details-page py-5">
          {/* Product section */}
  <div className="container px-4 px-lg-5 my-5">
    <div className="row gx-4 gx-lg-5 align-items-center">

      <div className="col-md-6">
        <img
          className="food-details-image mb-5 mb-md-0"
          src={data.imageUrl}
          alt={data.name || "Food"}
        />
      </div>

      <div className="col-md-6">
        <div className="food-details-category mb-3">Category <span>{data.category}</span></div>

        <h1 className="food-details-title">
          {data.name}
        </h1>

        <div className="food-details-price mb-3 tabular-nums">
          <span className='mx-2'>&#8377;{data.price}.00</span>
        </div>

        <p className="food-details-description">
         {data.description}
        </p>

        <div className="d-flex"> 
        
                  <button
            className="food-details-add flex-shrink-0"
            type="button"
            onClick={handleAddToCart}
          >
            <i className="bi bi-cart-fill me-1"></i>
            Add to cart
          </button>
        </div>
      </div>

    </div>
  </div>
</section>

    
  )
}

export default FoodDetails
