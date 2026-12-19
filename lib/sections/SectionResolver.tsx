import type { BlogPost, Category, Collection, Product, ThemeSection } from '@/lib/api';
import {
  BlogTeaserSection,
  CategoryGridSection,
  CollectionGridSection,
  FeatureCardsSection,
  HeroBannerSection,
  ProductGridSection,
  RichTextSection,
} from '@/components/sections/CoreSections';

interface ResolverData {
  products: Product[];
  collections: Collection[];
  categories: Category[];
  posts: BlogPost[];
}

export function SectionResolver({
  sections,
  data,
}: {
  sections: ThemeSection[];
  data: ResolverData;
}) {
  const activeSections: ThemeSection[] =
    sections && sections.length > 0
      ? sections.filter((s) => !s.hidden)
      : [
          { type: 'HeroBanner' },
          { type: 'CollectionGrid' },
          { type: 'ProductGrid' },
          { type: 'FeatureCards' },
          { type: 'CategoryGrid' },
          { type: 'RichText', props: { heading: 'Quality without compromise', body: 'Every item in our catalog is selected with care, transparent pricing, and dependable fulfillment.' } },
          { type: 'BlogTeaser' },
        ];

  return (
    <>
      {activeSections.map((section, idx) => {
        const props = { ...(section.settings || {}), ...(section.props || {}) };
        const key = section.id || `${section.type}-${idx}`;
        const normalized = section.type.toLowerCase().replace(/[_-]/g, '');

        switch (normalized) {
          case 'herobanner':
          case 'hero':
          case 'videohero':
            return <HeroBannerSection key={key} {...props} />;
          case 'collectiongrid':
          case 'collectionlist':
            return (
              <CollectionGridSection
                key={key}
                heading={typeof props.heading === 'string' ? props.heading : undefined}
                collections={data.collections}
                limit={typeof props.limit === 'number' ? props.limit : 4}
              />
            );
          case 'categorygrid':
            return (
              <CategoryGridSection
                key={key}
                heading={typeof props.heading === 'string' ? props.heading : undefined}
                categories={data.categories}
                limit={typeof props.limit === 'number' ? props.limit : 6}
              />
            );
          case 'productgrid':
          case 'featuredproducts':
            return (
              <ProductGridSection
                key={key}
                heading={typeof props.heading === 'string' ? props.heading : typeof props.title === 'string' ? props.title : undefined}
                products={data.products}
                limit={typeof props.limit === 'number' ? props.limit : 8}
              />
            );
          case 'featurecards':
            return (
              <FeatureCardsSection
                key={key}
                heading={typeof props.heading === 'string' ? props.heading : undefined}
              />
            );
          case 'richtext':
            return (
              <RichTextSection
                key={key}
                heading={typeof props.heading === 'string' ? props.heading : undefined}
                body={typeof props.body === 'string' ? props.body : typeof props.text === 'string' ? props.text : undefined}
              />
            );
          case 'blogteaser':
          case 'blog':
            return (
              <BlogTeaserSection
                key={key}
                heading={typeof props.heading === 'string' ? props.heading : undefined}
                posts={data.posts}
                limit={typeof props.limit === 'number' ? props.limit : 3}
              />
            );
          default:
            return null;
        }
      })}
    </>
  );
}
