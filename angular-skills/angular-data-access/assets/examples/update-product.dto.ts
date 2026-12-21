import type { CreateProductDto } from './create-product.dto';

// In this example PATCH accepts the same writable fields as POST, all optional.
// Narrow this allowlist if the actual API restricts any fields on update.
export type UpdateProductDto = Partial<CreateProductDto>;
