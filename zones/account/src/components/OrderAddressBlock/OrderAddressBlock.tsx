import { Stack, Text } from "@timmbr/ui";
import type { OrderAddress } from "@/lib/api/types";

/** Snapshot shipping or billing address on an order. */
export function OrderAddressBlock({ address }: { address: OrderAddress }) {
  return (
    <Text asChild variant="body-2" italic={false}>
      <address>
        <Stack gap={1}>
          <Stack gap={0.5}>
            <Text as="span" variant="body-2-medium">
              {address.firstName} {address.lastName}
            </Text>
            <span>{address.line1}</span>
            {address.line2 && <span>{address.line2}</span>}
            <span>
              {[address.city, address.state, address.postalCode]
                .filter(Boolean)
                .join(", ")}
              {address.country ? ` · ${address.country}` : ""}
            </span>
          </Stack>
          {address.phone && (
            <Text as="span" variant="body-2" foreground="muted">
              {address.phone}
            </Text>
          )}
        </Stack>
      </address>
    </Text>
  );
}
