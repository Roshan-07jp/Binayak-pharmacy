import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useRoleCheck, Permission } from "@/hooks/usePermissions";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface PermissionGuardProps {
  permission: Permission | Permission[];
  requireAll?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showDeniedMessage?: boolean;
}

export function PermissionGuard({
  permission,
  requireAll = true,
  children,
  fallback,
  showDeniedMessage = true,
}: PermissionGuardProps) {
  const { hasPermission, canAccess } = useRoleCheck();
  const { theme } = useTheme();
  const navigation = useNavigation();

  const permissions = Array.isArray(permission) ? permission : [permission];
  const hasAccess = requireAll
    ? permissions.every((p) => hasPermission(p))
    : permissions.some((p) => hasPermission(p));

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showDeniedMessage) {
    return null;
  }

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.content, { backgroundColor: theme.backgroundDefault }]}>
        <View style={[styles.iconContainer, { backgroundColor: theme.error + "20" }]}>
          <Feather name="lock" size={48} color={theme.error} />
        </View>
        <ThemedText type="h3" style={styles.title}>
          Access Denied
        </ThemedText>
        <ThemedText style={[styles.message, { color: theme.textSecondary }]}>
          You don't have permission to access this feature. Please contact your administrator to request access.
        </ThemedText>
        <Button
          variant="primary"
          onPress={() => navigation.goBack()}
          style={styles.button}
        >
          Go Back
        </Button>
      </View>
    </ThemedView>
  );
}

interface RoleGuardProps {
  roles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RoleGuard({ roles, children, fallback }: RoleGuardProps) {
  const { userRole } = useRoleCheck();

  if (roles.includes(userRole)) {
    return <>{children}</>;
  }

  return fallback ? <>{fallback}</> : null;
}

interface FeatureGuardProps {
  feature: "ai" | "reports" | "users" | "inventory" | "sales" | "backup";
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function FeatureGuard({ feature, children, fallback }: FeatureGuardProps) {
  const { canAccessAI, canViewReports, canManageUsers, canManageInventory, canManageSales, hasPermission } = useRoleCheck();

  const featureMap: Record<string, boolean> = {
    ai: canAccessAI,
    reports: canViewReports,
    users: canManageUsers,
    inventory: canManageInventory,
    sales: canManageSales,
    backup: hasPermission("backup_data"),
  };

  if (featureMap[feature]) {
    return <>{children}</>;
  }

  return fallback ? <>{fallback}</> : null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  content: {
    alignItems: "center",
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.xl,
    maxWidth: 400,
    width: "100%",
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  message: {
    textAlign: "center",
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  button: {
    minWidth: 150,
  },
});
