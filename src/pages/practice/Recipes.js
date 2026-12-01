import { useState, useEffect } from "react";
import Seo from "../../components/Seo";

function Recipes() {
  const [recipes, setRecipes] = useState([]);

  useEffect(() => {
    fetch("https://dummyjson.com/recipes")
      .then((res) => res.json())
      .then((data) => setRecipes(data.recipes))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="container">
      <Seo
        title="Recipes"
        description="Browse a collection of recipes."
      />
      <h1>Recipes</h1>
      {recipes.map((recipe) => (
        <div key={recipe.id}>
          <img
            src={recipe.image}
            alt={recipe.name}
            width="200"
            height="200"
          />
          <h2>Instructions</h2>
          {recipe.instructions.map((instruction, index) => (
            <p key={`${recipe.id}-${index}`}>{instruction}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

export default Recipes;
