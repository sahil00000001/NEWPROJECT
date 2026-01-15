export interface Notification {
  id: string;
  title: string;
  body: string;
  createDate: any;
  status: string;
  isNotificationRead: boolean;
}

export interface NotificationData {
  WidgetType?: string;
  [key: string]: any;
}
