function MenuCard({ item }) {
  return (
    <article>
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      <p>${item.price}</p>
    </article>
  );
}

export default MenuCard;
