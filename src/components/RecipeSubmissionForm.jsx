import React, { useState, useEffect } from "react";
import "./RecipeSubmissionForm.css";

export default function RecipeSubmissionForm() {
  const initialForm = {
    title: "",
    description: "",
    servings: "",
    difficulty: "Easy",
    category: "Appetizer",
    cuisine: "American",
    imageUrl: "",
    ingredients: [{ id: Date.now(), name: "", quantity: "", unit: "cups" }],
  };

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successRecipe, setSuccessRecipe] = useState(null);

  // simple update for top-level fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // dynamic ingredients
  const addIngredient = () => {
    setForm((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { id: Date.now() + Math.random(), name: "", quantity: "", unit: "cups" },
      ],
    }));
  };

  const removeIngredient = (id) => {
    setForm((prev) => ({ ...prev, ingredients: prev.ingredients.filter((i) => i.id !== id) }));
  };

  const updateIngredient = (id, field, value) => {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
  };

  // validation function
  const validateAll = (currentForm) => {
    const errs = {};
    // title
    if (!currentForm.title || currentForm.title.trim().length < 3) errs.title = "Title must be 3-50 characters";
    else if (currentForm.title.length > 50) errs.title = "Title must be 50 chars or less";

    // description
    if (!currentForm.description || currentForm.description.trim().length < 10) errs.description = "Description must be 10-500 characters";
    else if (currentForm.description.length > 500) errs.description = "Description must be 500 chars or less";

    // servings
    const s = Number(currentForm.servings);
    if (!currentForm.servings || isNaN(s) || s < 1 || s > 20) errs.servings = "Servings must be a number between 1 and 20";

    // image url (optional)
    if (currentForm.imageUrl && !/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(currentForm.imageUrl)) {
      errs.imageUrl = "Image URL should be a valid image link (jpg/png/gif/webp)";
    }

    // ingredients
    const ingErrs = [];
    currentForm.ingredients.forEach((ing) => {
      const e = {};
      if (!ing.name || ing.name.trim().length < 2) e.name = "Name 2-50 chars";
      else if (ing.name.length > 50) e.name = "Max 50 chars";
      const q = Number(ing.quantity);
      if (ing.quantity === "" || isNaN(q) || q < 0.1 || q > 1000) e.quantity = "Quantity 0.1-1000";
      if (!ing.unit) e.unit = "Unit required";
      ingErrs.push(e);
    });
    if (ingErrs.some((e) => Object.keys(e).length > 0)) errs.ingredients = ingErrs;

    return errs;
  };

  // real-time validation
  useEffect(() => {
    const v = validateAll(form);
    setErrors(v);
  }, [form]);

  // submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateAll(form);
    const hasErrors = Object.keys(v).length > 0;
    if (hasErrors) {
      setErrors(v);
      return;
    }

    setSubmitting(true);
    try {
      // simulate API
      await new Promise((res) => setTimeout(res, 700));
      setSuccessRecipe(form);
      setForm(initialForm);
      setErrors({});
    } catch (err) {
      setErrors({ submit: "Failed to submit. Try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="recipe-form-wrapper">
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange} />
          {errors.title && <div className="error">{errors.title}</div>}
        </label>

        <label>
          Description
          <textarea name="description" value={form.description} onChange={handleChange} />
          {errors.description && <div className="error">{errors.description}</div>}
        </label>

        <label>
          Servings
          <input name="servings" type="number" value={form.servings} onChange={handleChange} />
          {errors.servings && <div className="error">{errors.servings}</div>}
        </label>

        <label>
          Difficulty
          <select name="difficulty" value={form.difficulty} onChange={handleChange}>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </label>

        <label>
          Category
          <select name="category" value={form.category} onChange={handleChange}>
            <option>Appetizer</option>
            <option>Main Course</option>
            <option>Dessert</option>
            <option>Side Dish</option>
            <option>Beverage</option>
          </select>
        </label>

        <label>
          Cuisine
          <select name="cuisine" value={form.cuisine} onChange={handleChange}>
            <option>American</option>
            <option>Italian</option>
            <option>Mexican</option>
            <option>Asian</option>
            <option>Mediterranean</option>
            <option>Other</option>
          </select>
        </label>

        <label>
          Image URL
          <input name="imageUrl" value={form.imageUrl} onChange={handleChange} />
          {errors.imageUrl && <div className="error">{errors.imageUrl}</div>}
        </label>

        <fieldset>
          <legend>Ingredients</legend>
          {form.ingredients.map((ing) => (
            <div key={ing.id} className="ingredient-row">
              <input placeholder="Name" value={ing.name} onChange={(e) => updateIngredient(ing.id, "name", e.target.value)} />
              <input placeholder="Quantity" type="number" value={ing.quantity} onChange={(e) => updateIngredient(ing.id, "quantity", e.target.value)} />
              <select value={ing.unit} onChange={(e) => updateIngredient(ing.id, "unit", e.target.value)}>
                <option>cups</option>
                <option>tablespoons</option>
                <option>teaspoons</option>
                <option>ounces</option>
                <option>pounds</option>
                <option>grams</option>
                <option>pieces</option>
              </select>
              <button type="button" onClick={() => removeIngredient(ing.id)}>Remove</button>
            </div>
          ))}
          <button type="button" onClick={addIngredient}>Add Ingredient</button>
          {errors.ingredients && (
            <div className="error">
              {errors.ingredients.map((ie, idx) => (
                <div key={idx}>
                  {ie.name && <div>Ingredient {idx + 1} name: {ie.name}</div>}
                  {ie.quantity && <div>Ingredient {idx + 1} quantity: {ie.quantity}</div>}
                </div>
              ))}
            </div>
          )}
        </fieldset>

        <button type="submit" disabled={submitting}>Submit</button>
        {errors.submit && <div className="error">{errors.submit}</div>}
      </form>

      {successRecipe && (
        <div className="recipe-card">
          <h3>{successRecipe.title}</h3>
          {successRecipe.imageUrl && <img src={successRecipe.imageUrl} alt={successRecipe.title} />}
          <p>{successRecipe.description}</p>
          <div>Servings: {successRecipe.servings}</div>
          <div>Difficulty: {successRecipe.difficulty}</div>
          <div>Category: {successRecipe.category}</div>
          <h4>Ingredients</h4>
          <ul>{successRecipe.ingredients.map((ing) => <li key={ing.id}>{ing.quantity} {ing.unit} {ing.name}</li>)}</ul>
        </div>
      )}
    </div>
  );
}