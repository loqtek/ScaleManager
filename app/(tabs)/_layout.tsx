import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getServerConfig } from "../utils/getServer";
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { isV026OrHigher } from "../utils/headscaleVersion";
import { useTheme } from "@/theme";
import { spacing } from "@/theme/spacing";
import { TabSwipeHost } from "@/app/components/TabSwipeHost";

function tabIcon(name: ComponentProps<typeof MaterialCommunityIcons>["name"]) {
  function TabBarIcon({ color }: { color: string }) {
    return <MaterialCommunityIcons name={name} color={color} size={24} />;
  }
  TabBarIcon.displayName = `TabBarIcon(${name})`;
  return TabBarIcon;
}

export default function TabLayout() {
  const [hideRoutes, setHideRoutes] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    let cancelled = false;
    async function checkVersion() {
      const serverConf = await getServerConfig();
      if (!cancelled && isV026OrHigher(serverConf?.version)) {
        setHideRoutes(true);
      }
    }
    checkVersion();
    return () => {
      cancelled = true;
    };
  }, []);

  const tabOrder = useMemo(
    () =>
      hideRoutes
        ? ["index", "users", "devices", "preauthkeys", "apikeys", "acl"]
        : ["index", "users", "devices", "preauthkeys", "apikeys", "routes", "acl"],
    [hideRoutes],
  );

  const screenLayout = useMemo(
    () =>
      function SwipeScreenLayout({ children }: { children: ReactNode }) {
        return <TabSwipeHost tabOrder={tabOrder}>{children}</TabSwipeHost>;
      },
    [tabOrder],
  );

  return (
    <Tabs
      screenLayout={screenLayout}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.tabBarBorder,
          height: 84,
          paddingTop: spacing.xs,
          paddingBottom: spacing.sm,
        },
        tabBarLabelStyle: {
          ...theme.typography.label,
          marginTop: 2,
          fontSize: 11,
        },
        tabBarItemStyle: {
          paddingVertical: spacing.xs,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: tabIcon("home"),
        }}
      />

      <Tabs.Screen
        name="users"
        options={{
          title: "Users",
          tabBarIcon: tabIcon("account-group"),
        }}
      />

      <Tabs.Screen
        name="devices"
        options={{
          title: "Devices",
          tabBarIcon: tabIcon("devices"),
        }}
      />

      <Tabs.Screen
        name="preauthkeys"
        options={{
          title: "Auth Keys",
          tabBarIcon: tabIcon("key-chain"),
        }}
      />

      <Tabs.Screen
        name="apikeys"
        options={{
          title: "API Keys",
          tabBarIcon: tabIcon("key"),
        }}
      />

      <Tabs.Protected guard={!hideRoutes}>
        <Tabs.Screen
          name="routes"
          options={{
            title: "Routes",
            tabBarIcon: tabIcon("router-network"),
          }}
        />
      </Tabs.Protected>

      <Tabs.Screen
        name="acl"
        options={{
          title: "ACL",
          tabBarIcon: tabIcon("shield-account"),
        }}
      />
    </Tabs>
  );
}
