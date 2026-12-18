import { Stack, Text } from "@timmbr/ui";
import { formatDate } from "@timmbr/utils";
import { activityEventTitle } from "@/lib/orders";
import { strings } from "@/app/strings";
import type { OrderActivity } from "@/lib/api/types";

const t = strings.orders.activity;

/** Customer-visible order updates, newest first. */
export function OrderActivityList({
  activities,
}: {
  activities: OrderActivity[];
}) {
  if (activities.length === 0) {
    return (
      <Text variant="body-2" foreground="muted">
        {t.empty}
      </Text>
    );
  }

  const sorted = [...activities].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <Stack asChild gap={4}>
      <ul className="m-0 list-none p-0">
        {sorted.map((activity) => (
          <li
            key={activity.id}
            className="relative border-l-2 border-grey-200 pl-4 dark:border-grey-700"
          >
            <span
              className="absolute top-1.5 -left-[5px] size-2 rounded-full bg-primary"
              aria-hidden
            />
            <Stack gap={1}>
              <Stack gap={0.5}>
                <Text as="p" variant="body-2-medium">
                  {activityEventTitle(activity.eventType)}
                </Text>
                <Text variant="caption" foreground="muted">
                  {formatDate(activity.createdAt, "dateTime")}
                </Text>
              </Stack>
              {activity.description ? (
                <Text variant="body-2">{activity.description}</Text>
              ) : null}
            </Stack>
          </li>
        ))}
      </ul>
    </Stack>
  );
}
