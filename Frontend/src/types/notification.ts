export type NotificationType =
  | "like"
  | "comment"
  | "reply"
  | "community_join_request"
  | "community_join_approved";

export interface Notification {
  id: string;
  type: NotificationType;

  recipientId: string;

  actorId: string;
  actorName: string;
  actorAvatar?: string;

  message: string;

  postId?: number;
  communityId?: number;
  commentId?: number;

  isRead: boolean;
  createdAt: string;
}

export type NewNotification = Omit<
  Notification,
  "id" | "isRead" | "createdAt"
>;