import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, SUPPORTED_LOCALES } from '@/shared/lib/constants';

import enCommon from './messages/en/common.json';
import enNav from './messages/en/nav.json';
import enDashboard from './messages/en/dashboard.json';
import enModules from './messages/en/modules.json';
import enAuth from './messages/en/auth.json';
import enUsers from './messages/en/users.json';
import enEntity from './messages/en/entity.json';
import enProducts from './messages/en/products.json';
import enCategories from './messages/en/categories.json';
import enTags from './messages/en/tags.json';
import enProductSearch from './messages/en/product-search.json';
import enShop from './messages/en/shop.json';
import enCart from './messages/en/cart.json';
import enCheckout from './messages/en/checkout.json';
import enOrders from './messages/en/orders.json';
import enCommerce from './messages/en/commerce.json';
import enInventory from './messages/en/inventory.json';
import enInventoryUi from './messages/en/inventory-ui.json';
import enNotifications from './messages/en/notifications.json';
import enNotificationsUi from './messages/en/notifications-ui.json';

import viCommon from './messages/vi/common.json';
import viNav from './messages/vi/nav.json';
import viDashboard from './messages/vi/dashboard.json';
import viModules from './messages/vi/modules.json';
import viAuth from './messages/vi/auth.json';
import viUsers from './messages/vi/users.json';
import viEntity from './messages/vi/entity.json';
import viProducts from './messages/vi/products.json';
import viCategories from './messages/vi/categories.json';
import viTags from './messages/vi/tags.json';
import viProductSearch from './messages/vi/product-search.json';
import viShop from './messages/vi/shop.json';
import viCart from './messages/vi/cart.json';
import viCheckout from './messages/vi/checkout.json';
import viOrders from './messages/vi/orders.json';
import viCommerce from './messages/vi/commerce.json';
import viInventory from './messages/vi/inventory.json';
import viInventoryUi from './messages/vi/inventory-ui.json';
import viNotifications from './messages/vi/notifications.json';
import viNotificationsUi from './messages/vi/notifications-ui.json';

const messagesByLocale = {
  en: {
    common: enCommon,
    nav: enNav,
    dashboard: enDashboard,
    modules: enModules,
    auth: enAuth,
    users: enUsers,
    entity: enEntity,
    products: enProducts,
    categories: enCategories,
    tags: enTags,
    productSearch: enProductSearch,
    shop: enShop,
    cart: enCart,
    checkout: enCheckout,
    orders: enOrders,
    commerce: enCommerce,
    inventory: enInventory,
    inventoryUi: enInventoryUi,
    notifications: enNotifications,
    notificationsUi: enNotificationsUi,
  },
  vi: {
    common: viCommon,
    nav: viNav,
    dashboard: viDashboard,
    modules: viModules,
    auth: viAuth,
    users: viUsers,
    entity: viEntity,
    products: viProducts,
    categories: viCategories,
    tags: viTags,
    productSearch: viProductSearch,
    shop: viShop,
    cart: viCart,
    checkout: viCheckout,
    orders: viOrders,
    commerce: viCommerce,
    inventory: viInventory,
    inventoryUi: viInventoryUi,
    notifications: viNotifications,
    notificationsUi: viNotificationsUi,
  },
} satisfies Record<(typeof SUPPORTED_LOCALES)[number], unknown>;

/**
 * No URL-prefixed routing (see docs/frontend/i18n.md) — the active locale is
 * resolved from a cookie set by the locale switcher (shared/layout/LocaleSwitcher),
 * defaulting to DEFAULT_LOCALE when unset/unsupported.
 */
export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale = (SUPPORTED_LOCALES as readonly string[]).includes(cookieLocale ?? '')
    ? (cookieLocale as (typeof SUPPORTED_LOCALES)[number])
    : DEFAULT_LOCALE;

  return {
    locale,
    messages: messagesByLocale[locale],
  };
});
