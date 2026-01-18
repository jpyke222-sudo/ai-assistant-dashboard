import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { Loader2, Save, Key, Bell, Github } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { data: settings, isLoading } = trpc.settings.get.useQuery();
  const utils = trpc.useUtils();

  const [cursorApiKey, setCursorApiKey] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [notificationEmail, setNotificationEmail] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppNotifications, setInAppNotifications] = useState(true);

  useEffect(() => {
    if (settings) {
      setCursorApiKey(settings.cursorApiKey || "");
      setGithubToken(settings.githubToken || "");
      setNotificationEmail(settings.notificationEmail || "");
      const prefs = settings.notificationPreferences as { email?: boolean; inApp?: boolean } || {};
      setEmailNotifications(prefs.email ?? true);
      setInAppNotifications(prefs.inApp ?? true);
    }
  }, [settings]);

  const updateSettings = trpc.settings.update.useMutation({
    onSuccess: () => {
      toast.success("Settings saved successfully!");
      utils.settings.get.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to save settings: ${error.message}`);
    },
  });

  const handleSave = () => {
    updateSettings.mutate({
      cursorApiKey: cursorApiKey || undefined,
      githubToken: githubToken || undefined,
      notificationEmail: notificationEmail || undefined,
      notificationPreferences: {
        email: emailNotifications,
        inApp: inAppNotifications,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure API keys and notification preferences
        </p>
      </div>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API Keys
          </CardTitle>
          <CardDescription>
            Configure external service integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="cursorApiKey">Cursor Cloud Agent API Key</Label>
            <Input
              id="cursorApiKey"
              type="password"
              placeholder="key_..."
              value={cursorApiKey}
              onChange={(e) => setCursorApiKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Get your API key from the{" "}
              <a
                href="https://cursor.com/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Cursor Dashboard
              </a>
            </p>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="githubToken">GitHub Personal Access Token</Label>
            <Input
              id="githubToken"
              type="password"
              placeholder="ghp_..."
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Create a token with <code className="bg-muted px-1 py-0.5 rounded">repo</code> scope from{" "}
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                GitHub Settings
              </a>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>
            Manage how you receive updates about task completion
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="notificationEmail">Email Address</Label>
            <Input
              id="notificationEmail"
              type="email"
              placeholder="your@email.com"
              value={notificationEmail}
              onChange={(e) => setNotificationEmail(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Receive notifications about task completion and errors
            </p>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="emailNotifications">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive email alerts for important updates
                </p>
              </div>
              <Switch
                id="emailNotifications"
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="inAppNotifications">In-App Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Show notifications in the dashboard
                </p>
              </div>
              <Switch
                id="inAppNotifications"
                checked={inAppNotifications}
                onCheckedChange={setInAppNotifications}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 11Labs Integration Info */}
      <Card>
        <CardHeader>
          <CardTitle>11Labs Voice Integration</CardTitle>
          <CardDescription>
            Voice input is configured through your 11Labs agent
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your 11Labs agent is already configured to send voice inputs to the n8n workflow.
            The webhook URL is:
          </p>
          <div className="bg-muted p-3 rounded-md">
            <code className="text-xs">
              https://jp222.app.n8n.cloud/webhook/ca8e224a-0d1c-4180-9c0a-2b8e7a63149f
            </code>
          </div>
          <p className="text-xs text-muted-foreground">
            Make sure your 11Labs agent tool is configured to POST to this URL with the user input in the request body.
          </p>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={updateSettings.isPending}
          size="lg"
        >
          {updateSettings.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
