import React, { useEffect, useRef, useState, useCallback } from "react";
import ARTCAICallEngine, {
    AICallAgentType,
    AICallAgentState,
    AICallSubtitleData,
    AICallVoiceprintResult,
    AICallSendTextToAgentRequest,
} from "aliyun-auikit-aicall";
import "./App.less";

const time = { sendText: 0 };

const config = {
    muteMicrophone: true, // 是否静音麦克风，按需设置
};
const callConfig = {
    agentId: "f7202f989a2742e2982e83fe12389800", // 智能体ID
    agentType: AICallAgentType.AvatarAgent, // 智能体类型
    userId: "TestAvatar", // 推荐使用你的App登录后的用户id
    region: "cn-shanghai", // 智能体服务所在的区域
    userJoinToken: "", // RTC Token
};

function addEngineListener(engine: ARTCAICallEngine) {
    // 通过过程发生了错误
    engine.on("errorOccurred", (code: number) => {
        console.log("engine errorOccurred", code);
        engine.handup(); // 挂断
    });

    // 智能体实例已启动
    engine.on("agentStarted", () => {
        console.log("engine agentStarted");
    });

    // 通话开始
    engine.on("callBegin", () => {
        console.log("engine callBegin");
    });

    // 通话结束
    engine.on("callEnd", () => {
        console.log("engine callEnd");
    });

    // 智能体状态改变
    engine.on("agentStateChange", (newState: AICallAgentState) => {
        console.log("engine agentStateChange", newState);
    });

    // 智能体回答结果通知
    engine.on("agentSubtitleNotify", (subtitle: AICallSubtitleData) => {
        if (time.sendText) {
            const currentTime = new Date().getTime();
            console.log("engine agentSubtitleNotify time", currentTime - time.sendText, subtitle);
            time.sendText = 0;
        } else {
            console.log("engine agentSubtitleNotify", subtitle);
        }
    });

    // 用户语音识别结果通知
    engine.on(
        "userSubtitleNotify",
        (subtitle: AICallSubtitleData, voiceprintResult: AICallVoiceprintResult) => {
            console.log("engine userSubtitleNotify", subtitle, voiceprintResult);
        }
    );

    // 当前通话的音色发生了改变
    engine.on("voiceIdChanged", (voiceId: string) => {
        console.log("engine voiceIdChanged", voiceId);
    });

    // 当前通话的语音智能打断状态变更
    engine.on("voiceInterruptChanged", (enable: boolean) => {
        console.log("engine voiceInterruptChanged", enable);
    });
}

async function stopAIAgent(engine: ARTCAICallEngine): Promise<void> {
    engine.stopAgent();
    await new Promise((resolve) => {
        setTimeout(() => {
            resolve(true);
        }, 200);
    });
}

async function hangup(engine: ARTCAICallEngine): Promise<void> {
    await stopAIAgent(engine);
    await engine.handup();
    engine.removeAllListeners();
}

const App = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const textRef = useRef<HTMLTextAreaElement>(null);
    const [engine, setEngine] = useState<ARTCAICallEngine | null>(null);
    const onCall = useCallback(() => {
        const engine = new ARTCAICallEngine(config);
        setEngine(engine);
        addEngineListener(engine);
        engine.callWithConfig(callConfig);
        return () => {
            hangup(engine);
        };
    }, []);
    const onHangup = useCallback(async () => {
        if (!engine) {
            return;
        }
        await hangup(engine);
    }, [engine]);
    const onSend = useCallback(() => {
        if (!engine) {
            return;
        }
        const text = textRef.current?.value || "";
        const req = new AICallSendTextToAgentRequest(text);
        time.sendText = new Date().getTime();
        engine.sendTextToAgent(req);
    }, [engine, textRef]);

    useEffect(() => {
        if (engine && videoRef.current) {
            engine.setAgentView(videoRef.current);
        }
    }, [engine, videoRef]);

    return (
        <div className="app-container">
            <video ref={videoRef} className="video-player" />
            <div>
                <div className="call-controls">
                    <strong>AI Call</strong>
                    <button onClick={onCall}>Call</button>
                    <button onClick={onHangup}>Hangup</button>
                </div>
                <div className="text-input">
                    <textarea
                        ref={textRef}
                        defaultValue="Hey, it's great to see you! What's new with you these days?"
                    />
                    <button onClick={onSend}>Send</button>
                </div>
            </div>
        </div>
    );
};

export default App;
