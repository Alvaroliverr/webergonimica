import type { Product } from "../data/products";

/**
 * Genera el JSON-LD completo de Review + Product + Offer (incluyendo envío y devolución en ES)
 * compartido entre las fichas de sillas, escritorios y monitores.
 */
export function buildProductReviewJsonLd(product: Product, todayIso: string) {
  const positiveNotesList = {
    "@type": "ItemList",
    itemListElement: product.pros.map((pro: string, i: number) => ({
      "@type": "ListItem",
      position: i + 1,
      name: pro,
    })),
  };

  const negativeNotesList = {
    "@type": "ItemList",
    itemListElement: product.contras.map((contra: string, i: number) => ({
      "@type": "ListItem",
      position: i + 1,
      name: contra,
    })),
  };

  const priceNum = parseFloat(product.precio_raw);

  return {
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "Product",
      name: product.nombre,
      description: product.introduccion,
      brand: { "@type": "Brand", name: product.marca },
      image: product.imagen,
      offers: {
        "@type": "Offer",
        url: product.amazon_affiliate_link,
        priceCurrency: "EUR",
        price: product.precio_raw,
        availability: "https://schema.org/InStock",
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: !isNaN(priceNum) && priceNum >= 35 ? "0" : "3.99",
            currency: "EUR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "ES",
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
            transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "ES",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 30,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: "https://schema.org/FreeReturn",
        },
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.valoracion_amazon,
        reviewCount: product.num_opiniones,
      },
      positiveNotes: positiveNotesList,
      negativeNotes: negativeNotesList,
    },
    positiveNotes: positiveNotesList,
    negativeNotes: negativeNotesList,
    author: {
      "@type": "Organization",
      name: "ElDeskOps",
      url: "https://www.eldeskops.com/sobre-nosotros/",
    },
    reviewRating: {
      "@type": "Rating",
      ratingValue: product.puntuacion_setuppro,
      bestRating: 10,
    },
    datePublished: "2026-09-01",
    dateModified: todayIso,
  };
}
