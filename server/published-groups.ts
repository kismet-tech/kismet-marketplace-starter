import 'server-only';
import { BookableProductGroupPageSchema } from '@kismet-tech/sdk/server';

interface CatalogAccess {
    baseUrl: string;
    collection: string;
    apiKey: string;
}

// The starter's pinned SDK predates the additive Line field. Use its public
// group page decoder and retain only a valid Line supplied by the same response.
export async function readPublishedGroups(access: CatalogAccess, cursor?: string) {
    const url = new URL(access.baseUrl + '/developer/collections/' +
        encodeURIComponent(access.collection) + '/bookable-product-groups');
    url.searchParams.set('view', 'published');
    url.searchParams.set('limit', '50');
    if (cursor) url.searchParams.set('cursor', cursor);
    const response = await fetch(url, {
        headers: { Authorization: 'Bearer ' + access.apiKey },
        redirect: 'error',
    });
    if (!response.ok) throw new Error('Catalog group read failed (' + response.status + ')');
    const raw = await response.json();
    const page = BookableProductGroupPageSchema.parse(raw);
    const data = page.data.map((group, index) => {
        const line = raw.data[index].line;
        if (line?.resourceType !== 'bookable_product_line' || line.id !== group.id ||
            (line.type !== 'DESTINATION' && line.type !== 'THEME')) return group;
        return { ...group, line: { resourceType: 'bookable_product_line' as const,
            id: group.id, type: line.type as 'DESTINATION' | 'THEME' } };
    });
    return { data, page: page.page };
}
