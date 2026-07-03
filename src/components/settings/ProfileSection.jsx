import { useState, useEffect, useRef } from "react";
import { Camera, Loader2, Check, Mail, Bot, User } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function ProfileSection() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileRef = useRef(null);

  const [name, setName] = useState("");
  const [aiName, setAiName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setProfile(me);
        setName(me.preferred_name || "");
        setAiName(me.ai_name || "");
        setBio(me.bio || "");
        setAvatarUrl(me.avatar_url || "");
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const handleAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const up = await base44.integrations.Core.UploadFile({ file });
      setAvatarUrl(up.file_url);
    } catch (e) {}
    setUploadingAvatar(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({
        preferred_name: name,
        ai_name: aiName,
        bio: bio,
        avatar_url: avatarUrl,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {}
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  const initial = (name || profile?.email || "U").charAt(0).toUpperCase();

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden">
            {avatarUrl ? (
              <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-primary">{initial}</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg border-2 border-background"
          >
            {uploadingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarPick} className="hidden" />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Tap to change photo</p>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Display Name</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="pl-10 h-12 rounded-2xl" />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Email</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={profile?.email || ""} disabled className="pl-10 h-12 rounded-2xl opacity-60" />
        </div>
        <p className="text-xs text-muted-foreground/70 mt-1">Email can't be changed here.</p>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">AI Assistant Name</label>
        <div className="relative">
          <Bot className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={aiName} onChange={(e) => setAiName(e.target.value)} placeholder="e.g. Jarvis, Pixie..." className="pl-10 h-12 rounded-2xl" />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">About You</label>
        <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell your AI about yourself..." className="min-h-[100px] rounded-2xl resize-none" />
        <p className="text-xs text-muted-foreground/70 mt-1">Helps your AI give better suggestions.</p>
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full h-12 rounded-2xl">
        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
        {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
      </Button>
    </div>
  );
}