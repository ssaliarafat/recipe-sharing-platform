BEGIN;

DO $$
BEGIN
  IF (
    SELECT COUNT(*)
    FROM categories
    WHERE slug IN (
      'breakfast',
      'lunch',
      'dinner',
      'snacks',
      'desserts',
      'drinks',
      'other'
    )
  ) <> 7 THEN
    RAISE EXCEPTION
      'Migration 0005 requires the seven categories seeded by migration 0002.';
  END IF;
END;
$$;

WITH sample_recipes (
  id,
  category_slug,
  name,
  description,
  cooking_time_minutes,
  ingredients,
  instructions
) AS (
  VALUES
    (
      '3f470005-0000-4000-8000-000000000001'::UUID,
      'lunch',
      'Ugandan Rolex',
      'A Kampala street-food favorite: a soft chapati wrapped around a savory vegetable omelette. Prep: 15 minutes. Cooking: 12 minutes. Total: 27 minutes.',
      12,
      ARRAY[
        '2 large eggs',
        '2 medium chapatis',
        '1 small ripe tomato, finely diced',
        '1/4 small red onion, finely diced',
        '1/2 small green bell pepper, finely diced',
        '1 tbsp chopped cilantro',
        '1 tsp neutral oil',
        '1/4 tsp fine salt',
        '1/8 tsp black pepper'
      ]::TEXT[],
      ARRAY[
        'Beat the eggs with the salt and pepper, then stir in the tomato, onion, bell pepper, and cilantro.',
        'Warm a non-stick skillet over medium heat and add half of the oil. Pour in half the egg mixture and cook until set, about 2 minutes per side.',
        'Warm one chapati in the same pan, place the omelette on top, and roll it up firmly. Repeat with the remaining egg mixture and chapati.',
        'Serve the rolls hot, whole or cut in half.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000002'::UUID,
      'dinner',
      'Chicken Pilau',
      'Fragrant East African rice cooked with browned chicken, warm pilau spices, and potatoes. Prep: 25 minutes. Cooking: 45 minutes. Total: 70 minutes.',
      45,
      ARRAY[
        '600 g bone-in chicken pieces',
        '2 cups basmati rice, rinsed',
        '1 large onion, thinly sliced',
        '2 medium tomatoes, diced',
        '3 garlic cloves, minced',
        '1 tbsp grated fresh ginger',
        '2 medium potatoes, peeled and cut into 2 cm cubes',
        '1 tbsp pilau masala',
        '1 tsp ground cumin',
        '1 cinnamon stick',
        '4 green cardamom pods',
        '4 whole cloves',
        '3 tbsp vegetable oil',
        '3 cups chicken stock',
        '1 tsp fine salt'
      ]::TEXT[],
      ARRAY[
        'Rinse the rice until the water runs mostly clear, then drain it well.',
        'Heat the oil in a heavy pot. Brown the chicken on all sides in batches, then transfer it to a plate.',
        'Add the onion, cinnamon, cardamom, cloves, cumin, and pilau masala. Cook until the onion softens and the spices smell fragrant, then stir in the garlic and ginger.',
        'Add the tomatoes and potatoes and cook for 5 minutes. Return the chicken to the pot and stir to coat it in the spices.',
        'Add the drained rice, stock, and salt. Bring to a boil, cover, and simmer on low heat for about 25 minutes, until the rice and chicken are cooked through.',
        'Remove from the heat and rest covered for 10 minutes. Fluff gently and serve.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000003'::UUID,
      'dinner',
      'Beef Stew with Rice',
      'Tender beef simmered with tomatoes and vegetables, served with fluffy long-grain rice. Prep: 25 minutes. Cooking: 75 minutes. Total: 100 minutes.',
      75,
      ARRAY[
        '600 g stewing beef, cut into 3 cm cubes',
        '2 cups long-grain rice, rinsed',
        '1 large onion, diced',
        '2 carrots, peeled and cut into chunks',
        '2 medium tomatoes, chopped',
        '2 garlic cloves, minced',
        '2 tbsp tomato paste',
        '1 1/2 tbsp vegetable oil',
        '4 cups beef stock',
        '1 tsp paprika',
        '1 bay leaf',
        '1 tsp fine salt',
        '1/2 tsp black pepper'
      ]::TEXT[],
      ARRAY[
        'Pat the beef dry and season it with the salt, pepper, and paprika.',
        'Heat the oil in a heavy pot and brown the beef in batches. Transfer the browned beef to a plate.',
        'Add the onion and carrots and cook for 5 minutes. Stir in the garlic and tomato paste, then add the chopped tomatoes and cook until they begin to soften.',
        'Return the beef to the pot. Add the stock and bay leaf, bring to a gentle simmer, cover, and cook for 60 to 70 minutes until the beef is tender.',
        'While the stew finishes, combine the rinsed rice with 3 cups of water in a saucepan. Bring to a boil, cover, and cook on low for 15 minutes, then rest for 5 minutes.',
        'Remove the bay leaf, taste and adjust the stew seasoning, then serve the beef and vegetables over the rice.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000004'::UUID,
      'snacks',
      'Crispy Samosas',
      'Golden pastry parcels filled with spiced beef and peas, ideal for sharing as a snack. Prep: 35 minutes. Cooking: 20 minutes. Total: 55 minutes.',
      20,
      ARRAY[
        '12 samosa pastry sheets',
        '300 g lean minced beef',
        '1 small onion, finely diced',
        '1/2 cup green peas',
        '1 tbsp vegetable oil',
        '1 tsp ground cumin',
        '1 tsp curry powder',
        '1/2 tsp ground coriander',
        '1/2 tsp fine salt',
        '1 tbsp all-purpose flour',
        '2 tbsp water',
        '500 ml neutral oil for frying'
      ]::TEXT[],
      ARRAY[
        'Heat 1 tablespoon of oil in a skillet. Cook the onion until soft, add the minced beef, cumin, curry powder, coriander, and salt, and cook until the beef is browned.',
        'Stir in the peas and cook for 2 minutes. Spread the filling on a plate and let it cool completely.',
        'Mix the flour with 2 tablespoons of water to make a sealing paste. Fold each pastry sheet into a cone, fill it with the cooled mixture, and seal the open edge with the paste.',
        'Heat the frying oil to about 170 C. Fry the samosas in batches for 3 to 4 minutes, turning once, until crisp and golden.',
        'Drain on a rack or paper towels and serve warm.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000005'::UUID,
      'breakfast',
      'Banana Pancakes',
      'Soft, lightly spiced pancakes made with ripe bananas and pantry staples. Prep: 10 minutes. Cooking: 15 minutes. Total: 25 minutes.',
      15,
      ARRAY[
        '2 ripe bananas',
        '2 large eggs',
        '1 cup all-purpose flour',
        '3/4 cup milk',
        '1 tsp baking powder',
        '1 tbsp granulated sugar',
        '1/4 tsp ground cinnamon',
        '1/8 tsp fine salt',
        '1 tbsp butter for the pan'
      ]::TEXT[],
      ARRAY[
        'Mash the bananas in a mixing bowl until mostly smooth, then whisk in the eggs and milk.',
        'In a second bowl, combine the flour, baking powder, sugar, cinnamon, and salt.',
        'Fold the dry ingredients into the banana mixture just until no dry flour remains. Do not overmix.',
        'Warm a lightly buttered skillet over medium heat. Pour about 1/4 cup of batter per pancake and cook until bubbles form on top.',
        'Flip and cook the other side until golden and cooked through. Repeat with the remaining batter and serve warm.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000006'::UUID,
      'drinks',
      'Passion Fruit Juice',
      'A bright, tangy juice balanced with a quick homemade syrup and served chilled. Prep: 15 minutes. Cooking: 5 minutes. Chilling: 30 minutes.',
      5,
      ARRAY[
        '6 ripe passion fruits',
        '1/4 cup granulated sugar',
        '1/4 cup water for the syrup',
        '3 cups cold water',
        '1 tbsp fresh lime juice',
        '2 cups ice'
      ]::TEXT[],
      ARRAY[
        'Combine the sugar and 1/4 cup of water in a small saucepan. Simmer for 3 to 5 minutes, stirring until the sugar dissolves, then cool the syrup.',
        'Halve the passion fruits and scoop the pulp into a bowl. Strain through a fine sieve, pressing gently to collect the juice while leaving most seeds behind.',
        'Stir the passion fruit juice, cooled syrup, cold water, and lime juice together in a jug.',
        'Chill for 30 minutes, taste and adjust the sweetness with a little more cold water if desired, then serve over ice.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000007'::UUID,
      'other',
      'Coconut Rice',
      'Creamy, gently fragrant rice that pairs well with grilled vegetables, fish, or a savory stew. Prep: 10 minutes. Cooking: 25 minutes. Total: 35 minutes.',
      25,
      ARRAY[
        '2 cups long-grain rice, rinsed and drained',
        '1 can (400 ml) coconut milk',
        '1 1/2 cups water',
        '1/2 tsp fine salt',
        '1 tsp grated fresh ginger'
      ]::TEXT[],
      ARRAY[
        'Rinse the rice under cold water until the water runs mostly clear, then drain thoroughly.',
        'Add the rice, coconut milk, water, salt, and ginger to a saucepan and stir once to combine.',
        'Bring to a gentle boil over medium heat. Cover, reduce the heat to low, and cook for 18 to 20 minutes until the liquid is absorbed.',
        'Remove from the heat and let the rice rest, covered, for 5 minutes. Fluff with a fork and serve.'
      ]::TEXT[]
    ),
    (
      '3f470005-0000-4000-8000-000000000008'::UUID,
      'desserts',
      'Chocolate Mug Cake',
      'A quick, single-serving chocolate cake mixed and cooked in a mug. Prep: 5 minutes. Cooking: 2 minutes. Total: 7 minutes.',
      2,
      ARRAY[
        '4 tbsp all-purpose flour',
        '2 tbsp unsweetened cocoa powder',
        '2 tbsp granulated sugar',
        '1/4 tsp baking powder',
        '1 pinch fine salt',
        '3 tbsp milk',
        '2 tbsp neutral oil',
        '1/4 tsp vanilla extract',
        '1 tbsp chocolate chips'
      ]::TEXT[],
      ARRAY[
        'In a microwave-safe mug, whisk together the flour, cocoa, sugar, baking powder, and salt.',
        'Add the milk, oil, and vanilla. Stir until a smooth batter forms, scraping the bottom and sides of the mug.',
        'Fold in the chocolate chips and microwave on high for 70 to 90 seconds, until the cake has risen and the center is just set.',
        'Let the mug cake stand for 1 minute before eating; the mug will be hot.'
      ]::TEXT[]
    )
),
inserted_recipes AS (
  INSERT INTO recipes (
    id,
    author_name,
    name,
    description,
    category_id,
    cooking_time_minutes,
    status,
    image_url
  )
  SELECT
    sample.id,
    'RecipeShare Demo Kitchen',
    sample.name,
    sample.description,
    category.id,
    sample.cooking_time_minutes,
    'published',
    NULL
  FROM sample_recipes AS sample
  INNER JOIN categories AS category ON category.slug = sample.category_slug
  ON CONFLICT (id) DO NOTHING
  RETURNING id
),
inserted_ingredients AS (
  INSERT INTO recipe_ingredients (recipe_id, ingredient_text, position)
  SELECT
    recipe.id,
    ingredient.ingredient_text,
    CAST(ingredient.ingredient_position AS INTEGER)
  FROM inserted_recipes AS recipe
  INNER JOIN sample_recipes AS sample ON sample.id = recipe.id
  CROSS JOIN LATERAL UNNEST(sample.ingredients)
    WITH ORDINALITY AS ingredient(ingredient_text, ingredient_position)
  RETURNING recipe_id
),
inserted_instructions AS (
  INSERT INTO recipe_instructions (recipe_id, instruction_text, position)
  SELECT
    recipe.id,
    instruction.instruction_text,
    CAST(instruction.instruction_position AS INTEGER)
  FROM inserted_recipes AS recipe
  INNER JOIN sample_recipes AS sample ON sample.id = recipe.id
  CROSS JOIN LATERAL UNNEST(sample.instructions)
    WITH ORDINALITY AS instruction(instruction_text, instruction_position)
  RETURNING recipe_id
)
SELECT
  (SELECT COUNT(*) FROM inserted_recipes) AS recipes_inserted,
  (SELECT COUNT(*) FROM inserted_ingredients) AS ingredients_inserted,
  (SELECT COUNT(*) FROM inserted_instructions) AS instructions_inserted;

COMMIT;
