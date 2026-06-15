import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding reviews...');

  // Get all products
  const products = await prisma.product.findMany();

  if (products.length === 0) {
    console.log('No products found. Run the main seed first.');
    return;
  }

  // Clear existing reviews
  await prisma.review.deleteMany();

  const reviewsData = [
    // Shorts BREEZE
    {
      userName: 'Carlos M.',
      rating: 5,
      comment: 'Los mejores shorts que he comprado. La tela es súper fresca y el ajuste perfecto para el calor. Ya quiero comprar otro color.',
    },
    {
      userName: 'Miguel R.',
      rating: 4,
      comment: 'Muy cómodos y ligeros. El logo bordado se ve premium. Tardaron un poco en llegar pero valió la pena.',
    },
    {
      userName: 'Andrés P.',
      rating: 5,
      comment: 'Excelente calidad, el algodón se siente premium. Los uso para el gym y para salir, son versátiles.',
    },

    // Hoodie BOLD
    {
      userName: 'Roberto D.',
      rating: 5,
      comment: 'El hoodie es brutal. El forro polar es súper cálido y el oversize queda espectacular. El vinotinto es un color que atrae miradas.',
    },
    {
      userName: 'Daniel S.',
      rating: 4,
      comment: 'Calidad top, el bordado del logo está impecable. Le doy 4 estrellas porque me gustaría que tuvieran más tallas grandes.',
    },
    {
      userName: 'Javier L.',
      rating: 5,
      comment: 'Lo compré en negro y ya quiero el marrón. La tela es gruesa sin sentirse pesada. 100% recomendado.',
    },

    // Sweater AFTER DARK
    {
      userName: 'Fernando G.',
      rating: 5,
      comment: 'El suéter negro es elegante y cómodo al mismo tiempo. Perfecto para una salida nocturna. El logo bordado le da el toque streetwear.',
    },
    {
      userName: 'Luis M.',
      rating: 4,
      comment: 'Muy buen suéter, el corte relajado es lo que buscaba. El rosa es más llamativo de lo que esperaba, pero me encanta.',
    },

    // Sweater PEARL
    {
      userName: 'Sebastián V.',
      rating: 5,
      comment: 'Edición limitada que vale cada bolívar. El tono perla es único, no hay nada igual en el mercado. La calidad del algodón se nota.',
    },
    {
      userName: 'Ricardo T.',
      rating: 4,
      comment: 'Diseño exclusivo y elegante. Me encanta que sea limited drop, te sientes especial usándolo. Talla real, pedí mi talla normal y quedó perfecto.',
    },
    {
      userName: 'Diego H.',
      rating: 5,
      comment: 'Increíble la calidad de N10K. El suéter perla es una obra de arte, la textura del algodón es premium. Sin duda mi compra favorita.',
    },

    // Tee LIMITLESS
    {
      userName: 'Pedro C.',
      rating: 5,
      comment: 'La franela oversize es exactamente lo que esperaba. El estampado no se borra con los lavados y el algodón peinado se siente suave.',
    },
    {
      userName: 'Alejandro N.',
      rating: 4,
      comment: 'Muy buena franela, el oversize queda genial. Le doy 4 porque me hubiera gustado más colores disponibles.',
    },
    {
      userName: 'José F.',
      rating: 5,
      comment: 'La uso cada semana, es mi franela favorita. El estampado N10K en la espalda se ve agresivo y con estilo.',
    },

    // Tank FEARLESS
    {
      userName: 'Manuel O.',
      rating: 4,
      comment: 'Perfecta para el gym o la playa. La tela stretch es cómoda y no se deforma. El rojo es intenso y llamativo.',
    },
    {
      userName: 'Gabriel W.',
      rating: 5,
      comment: 'Actitud pura. La franelilla se siente premium y el corte queda perfecto. Ya pedí la negra también.',
    },
  ];

  // Assign reviews to products (roughly 2-3 per product)
  let reviewIndex = 0;
  for (const product of products) {
    const reviewsForProduct = reviewsData.slice(reviewIndex, reviewIndex + 3);
    reviewIndex += 3;

    for (const reviewData of reviewsForProduct) {
      if (!reviewData) break;
      await prisma.review.create({
        data: {
          productId: product.id,
          userName: reviewData.userName,
          rating: reviewData.rating,
          comment: reviewData.comment,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last 30 days
        },
      });
    }
    console.log(`Created reviews for: ${product.name}`);
  }

  console.log('\nReviews seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
