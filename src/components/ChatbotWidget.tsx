import { useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-hover bg-primary hover:bg-primary-dark transition-all duration-300"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-80 h-96 shadow-hover flex flex-col animate-scale-in">
          <div className="flex items-center justify-between p-4 border-b bg-gradient-hero text-primary-foreground rounded-t-lg">
            <div>
              <h3 className="font-semibold">🌾 KisaanSaathi</h3>
              <p className="text-xs opacity-90">Your farming companion</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 p-0 hover:bg-primary-light"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-gradient-card">
            <div className="space-y-3">
              <div className="bg-accent p-3 rounded-lg rounded-tl-none">
                <p className="text-sm">
                  🙏 Namaste! I'm KisaanSaathi, your farming companion. I can help you with pricing advice, crop suggestions, and guide you through the platform. How may I assist you today?
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    setMessage("");
                  }
                }}
                className="flex-1 rounded-full"
              />
              <Button
                size="icon"
                onClick={() => setMessage("")}
                className="rounded-full bg-primary hover:bg-primary-dark"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
};

export default ChatbotWidget;
