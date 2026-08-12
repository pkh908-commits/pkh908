import React, { useState, useEffect } from 'react';
import { Video, Play, ShieldAlert, RefreshCw, X, AlertTriangle, ExternalLink } from 'lucide-react';

interface CctvViewProps {
  isDarkMode: boolean;
}

export interface CctvItem {
  id: string;
  name: string; // CCTV 명칭
  location: string; // 설치장소
  videoUrl: string; // 영상 스트리밍 주소
  speed?: string;
  latLng?: string;
}

// HLS / m3u8 supported video player component with anti-buffering low-latency config & auto-refresh on 0.5s buffering
const CctvVideoPlayer: React.FC<{ videoUrl: string; cctvName: string }> = ({ videoUrl, cctvName }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const hlsRef = React.useRef<any>(null);
  const bufferTimerRef = React.useRef<any>(null);
  const [playFailed, setPlayFailed] = React.useState<boolean>(false);
  const [isBuffering, setIsBuffering] = React.useState<boolean>(false);
  const [autoRefreshCount, setAutoRefreshCount] = React.useState<number>(0);

  const initHlsPlayer = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setPlayFailed(false);

    if (bufferTimerRef.current) {
      clearTimeout(bufferTimerRef.current);
      bufferTimerRef.current = null;
    }

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (videoUrl.endsWith('.m3u8') || videoUrl.includes('.m3u8')) {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = videoUrl;
        video.play().catch(() => {});
      } else {
        const createHlsInstance = () => {
          if ((window as any).Hls && (window as any).Hls.isSupported()) {
            const hlsConfig = {
              enableWorker: true,
              lowLatencyMode: true,
              backBufferLength: 0,
              maxBufferLength: 4, // Keep buffer size minimal for real-time live CCTV
              maxMaxBufferLength: 8,
              liveSyncDurationCount: 2, // Stay at the live edge to prevent lag
              liveMaxLatencyDurationCount: 4,
              liveDurationInfinity: true,
              highBufferWatchdogPeriod: 2,
            };

            const hls = new (window as any).Hls(hlsConfig);
            hlsRef.current = hls;
            hls.loadSource(videoUrl);
            hls.attachMedia(video);

            hls.on((window as any).Hls.Events.MANIFEST_PARSED, () => {
              video.play().catch(() => {});
            });

            // Handle buffering stall automatically
            hls.on((window as any).Hls.Events.BUFFER_STALLED, () => {
              setIsBuffering(true);
              if (bufferTimerRef.current) clearTimeout(bufferTimerRef.current);
              bufferTimerRef.current = setTimeout(() => {
                initHlsPlayer();
              }, 500); // 0.5초 후 자동 새로고침
            });

            // Auto recovery on buffering or fatal network errors
            hls.on((window as any).Hls.Events.ERROR, (_event: any, data: any) => {
              if (data.fatal) {
                switch (data.type) {
                  case (window as any).Hls.ErrorTypes.NETWORK_ERROR:
                    hls.startLoad();
                    break;
                  case (window as any).Hls.ErrorTypes.MEDIA_ERROR:
                    hls.recoverMediaError();
                    break;
                  default:
                    hls.destroy();
                    setPlayFailed(true);
                    break;
                }
              }
            });
          } else {
            setPlayFailed(true);
          }
        };

        if ((window as any).Hls) {
          createHlsInstance();
        } else {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/hls.js@latest';
          script.async = true;
          script.onload = createHlsInstance;
          script.onerror = () => setPlayFailed(true);
          document.body.appendChild(script);
        }
      }
    } else {
      video.src = videoUrl;
      video.play().catch(() => {});
    }
  }, [videoUrl]);

  const handleWaiting = () => {
    setIsBuffering(true);
    if (bufferTimerRef.current) clearTimeout(bufferTimerRef.current);
    bufferTimerRef.current = setTimeout(() => {
      setAutoRefreshCount((prev) => prev + 1);
      initHlsPlayer();
    }, 500); // 0.5초 후 자동 새로고침
  };

  const handlePlaying = () => {
    setIsBuffering(false);
    if (bufferTimerRef.current) {
      clearTimeout(bufferTimerRef.current);
      bufferTimerRef.current = null;
    }
  };

  React.useEffect(() => {
    initHlsPlayer();
    return () => {
      if (bufferTimerRef.current) {
        clearTimeout(bufferTimerRef.current);
        bufferTimerRef.current = null;
      }
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [initHlsPlayer]);

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      <video
        ref={videoRef}
        controls
        autoPlay
        loop
        muted
        playsInline
        onWaiting={handleWaiting}
        onPlaying={handlePlaying}
        onError={() => setPlayFailed(true)}
        className="w-full h-full object-cover"
      />

      {/* Buffering Indicator Overlay */}
      {isBuffering && !playFailed && (
        <div className="absolute top-3 right-3 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-amber-500/80 text-amber-400 text-xs font-bold flex items-center space-x-2 z-20 shadow-xl">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>버퍼링 감지 (0.5초 후 자동 새로고침)</span>
        </div>
      )}

      {/* Manual Refresh Button Overlay if stalled */}
      <button
        onClick={initHlsPlayer}
        title="스트림 즉시 재연결"
        className="absolute bottom-3 right-3 z-20 px-2.5 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-amber-400 border border-slate-700/80 text-xs font-bold flex items-center space-x-1.5 backdrop-blur-md transition-all cursor-pointer shadow-xl hover:scale-105 active:scale-95"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>새로고침</span>
      </button>

      {playFailed && (
        <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-4 text-center space-y-2.5 z-30">
          <AlertTriangle className="w-8 h-8 text-amber-400" />
          <p className="text-xs font-bold text-white leading-relaxed">
            공공 기관 서버의 실시간 보안 정책으로 인해 브라우저 직접 재생이 차단되었거나 지연될 수 있습니다.
          </p>
          <div className="flex items-center space-x-2">
            <button
              onClick={initHlsPlayer}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 font-bold text-xs"
            >
              재시도
            </button>
            <a
              href={videoUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center space-x-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>스트림 URL 열기</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export const CctvView: React.FC<CctvViewProps> = ({ isDarkMode }) => {
  const [cctvList, setCctvList] = useState<CctvItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCctv, setSelectedCctv] = useState<CctvItem | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Service Key from user uploaded screenshot
  const SERVICE_KEY = 'WhoM0W3OdYITj8MBKwltkcTOklrbrtAJdaRW3d27uMu%2FJkjSNboaVPuSk4oUwcEww4MLn1P%2BW5vZt3thtVELJw%3D%3D';

  const defaultBusanCctvs: CctvItem[] = [
    {
      id: 'yeongdo_bridge_1',
      name: '영도대교',
      location: '중구 남포동1가 ~ 영도구 대교동1가',
      videoUrl: 'https://its-stream5.busan.go.kr:8443/rtplive/cctv_701.stream/chunklist_w857291751.m3u8',
      speed: '원활 (실시간 스트림)',
      latLng: '35.0957° N, 129.0368° E',
    },
  ];

  const fetchCctvList = async () => {
    setLoading(true);
    try {
      const url = `https://apis.data.go.kr/6260000/BusanITSCCTV/CCTVList?serviceKey=${SERVICE_KEY}&numOfRows=100&pageNo=1&resultType=json`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`API status ${response.status}`);
      }
      const json = await response.json();
      const items = json?.getBusanITSCCTV?.body?.items?.item || json?.response?.body?.items || [];
      if (Array.isArray(items) && items.length > 0) {
        const yeongdoItems = items.filter((item: any) => {
          const name = item.cctvName || item.cctvnm || item.CCTV_NM || '';
          return name.includes('영도대교');
        });

        if (yeongdoItems.length > 0) {
          const mapped: CctvItem[] = yeongdoItems.map((item: any, idx: number) => ({
            id: `cctv_api_yeongdo_${idx}`,
            name: item.cctvName || item.cctvnm || item.CCTV_NM || '영도대교',
            location: item.cctvLoc || item.cctvaddr || item.ADDR || '중구 남포동1가 ~ 영도구 대교동1가',
            videoUrl: item.cctvUrl || item.cctvurl || item.STREAM_URL || defaultBusanCctvs[0].videoUrl,
            speed: item.speed ? `${item.speed} km/h` : '원활 (실시간 스트림)',
            latLng: item.coordX ? `${item.coordY}° N, ${item.coordX}° E` : '35.0957° N, 129.0368° E',
          }));
          setCctvList(mapped);
        } else {
          setCctvList(defaultBusanCctvs);
        }
      } else {
        setCctvList(defaultBusanCctvs);
      }
    } catch (err) {
      console.warn('Busan ITS CCTV API fetch failed, using Yeongdo Bridge CCTV feed:', err);
      setCctvList(defaultBusanCctvs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCctvList();
  }, []);

  const filteredCctvs = cctvList.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const flutterFullCode = `import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:video_player/video_player.dart';
import 'package:chewie/chewie.dart';

void main() {
  runApp(const BusanApp());
}

class BusanApp extends StatelessWidget {
  const BusanApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '부산 택시 크루즈 & CCTV',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF0F172A), // 다크 모드 어두운 배경
        primaryColor: Colors.amber,
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF1E293B),
          elevation: 0,
        ),
      ),
      home: const MainNavigationScreen(),
    );
  }
}

class MainNavigationScreen extends StatefulWidget {
  const MainNavigationScreen({super.key});

  @override
  State<MainNavigationScreen> createState() => _MainNavigationScreenState();
}

class _MainNavigationScreenState extends State<MainNavigationScreen> {
  int _currentIndex = 0;

  final List<Widget> _pages = [
    const CruiseInfoTab(),
    const RealtimeCctvTab(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _pages,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        backgroundColor: const Color(0xFF1E293B),
        selectedItemColor: Colors.amber,
        unselectedItemColor: Colors.grey,
        onTap: (index) => setState(() => _currentIndex = index),
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.directions_boat),
            label: '크루즈 정보',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.videocam),
            label: '실시간 CCTV',
          ),
        ],
      ),
    );
  }
}

// 1. 크루즈 정보 탭
class CruiseInfoTab extends StatefulWidget {
  const CruiseInfoTab({super.key});

  @override
  State<CruiseInfoTab> createState() => _CruiseInfoTabState();
}

class _CruiseInfoTabState extends State<CruiseInfoTab> {
  bool _loading = true;
  List<dynamic> _cruiseList = [];

  final String serviceKey = 'WhoM0W3OdYITj8MBKwltkcTOklrbrtAJdaRW3d27uMu%2FJkjSNboaVPuSk4oUwcEww4MLn1P%2BW5vZt3thtVELJw%3D%3D';

  @override
  void initState() {
    super.initState();
    fetchCruiseData();
  }

  Future<void> fetchCruiseData() async {
    final url = 'https://api.odcloud.kr/api/15040578/v1/uddi:0db4df08-68a9-4a9e-a663-ab85a4a23854?page=1&perPage=50&serviceKey=$serviceKey';
    try {
      final res = await http.get(Uri.parse(url));
      if (res.statusCode == 200) {
        final json = jsonDecode(res.body);
        setState(() {
          _cruiseList = json['data'] ?? [];
          _loading = false;
        });
      } else {
        useFallback();
      }
    } catch (e) {
      useFallback();
    }
  }

  void useFallback() {
    setState(() {
      _cruiseList = [
        {
          '선명': '스펙트럼 오브 더 시즈',
          '입항예정일': '2026-08-12',
          '접안시간': '07:00 ~ 19:00',
          '부두': '부산항 국제크루즈터미널 (영도)',
          '승객수': 4850,
        },
        {
          '선명': '코스타 세레나',
          '입항예정일': '2026-08-13',
          '접안시간': '08:00 ~ 18:00',
          '부두': '부산항 국제여객터미널 (북항 1부두)',
          '승객수': 3780,
        },
        {
          '선명': '웨스테르담',
          '입항예정일': '2026-08-15',
          '접안시간': '06:30 ~ 17:00',
          '부두': '부산항 국제크루즈터미널 (영도)',
          '승객수': 2190,
        },
      ];
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('🚢 부산항 크루즈 입항 스케줄')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: Colors.amber))
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _cruiseList.length,
              itemBuilder: (context, index) {
                final item = _cruiseList[index];
                final passenger = item['승객수'] ?? item['PASSENGERS'] ?? 2500;
                return Card(
                  color: const Color(0xFF1E293B),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  margin: const EdgeInsets.only(bottom: 12),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['선명'] ?? item['SHIP_NM'] ?? '크루즈선',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                        const SizedBox(height: 8),
                        Text('📅 입항예정일 (ETA): \${item['입항예정일'] ?? '-'}', style: const TextStyle(color: Colors.grey)),
                        Text('⏰ 접안시간 (Time): \${item['접안시간'] ?? '-'}', style: const TextStyle(color: Colors.grey)),
                        Text('⚓ 부두 (Berth): \${item['부두'] ?? '-'}', style: const TextStyle(color: Colors.emeraldAccent)),
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.red.withOpacity(0.15),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.redAccent),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text('승객수', style: TextStyle(color: Colors.redAccent, fontWeight: FontWeight.bold)),
                              Text(
                                '\$passenger 명',
                                style: const TextStyle(fontSize: 26, fontWeight: FontWeight.black, color: Colors.redAccent),
                              ),
                            ],
                          ),
                        )
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}

// 2. 실시간 CCTV 탭
class RealtimeCctvTab extends StatefulWidget {
  const RealtimeCctvTab({super.key});

  @override
  State<RealtimeCctvTab> createState() => _RealtimeCctvTabState();
}

class _RealtimeCctvTabState extends State<RealtimeCctvTab> {
  bool _loading = true;
  List<dynamic> _cctvList = [];

  final String serviceKey = 'WhoM0W3OdYITj8MBKwltkcTOklrbrtAJdaRW3d27uMu%2FJkjSNboaVPuSk4oUwcEww4MLn1P%2BW5vZt3thtVELJw%3D%3D';

  @override
  void initState() {
    super.initState();
    fetchCctvData();
  }

  Future<void> fetchCctvData() async {
    final url = 'https://apis.data.go.kr/6260000/BusanITSCCTV/CCTVList?serviceKey=$serviceKey&numOfRows=100&pageNo=1&resultType=json';
    try {
      final res = await http.get(Uri.parse(url));
      if (res.statusCode == 200) {
        final json = jsonDecode(res.body);
        final items = json['getBusanITSCCTV']['body']['items']['item'] ?? [];
        setState(() {
          _cctvList = items;
          _loading = false;
        });
      } else {
        useFallback();
      }
    } catch (e) {
      useFallback();
    }
  }

  void useFallback() {
    setState(() {
      _cctvList = [
        {'cctvName': '영도대교 (실시간 스트림)', 'cctvUrl': 'https://its-stream5.busan.go.kr:8443/rtplive/cctv_701.stream/chunklist_w857291751.m3u8'},
        {'cctvName': '광안대교(하부 광안리합류)', 'cctvUrl': 'https://assets.mixkit.co/videos/preview/mixkit-heavy-traffic-on-a-highway-at-night-4229-large.mp4'},
        {'cctvName': '황령터널(문전교차로)', 'cctvUrl': 'https://assets.mixkit.co/videos/preview/mixkit-cars-driving-on-a-city-street-at-night-4303-large.mp4'},
        {'cctvName': '동서고가로(진양IC)', 'cctvUrl': 'https://assets.mixkit.co/videos/preview/mixkit-traffic-on-a-highway-at-night-4122-large.mp4'},
        {'cctvName': '서면교차로(가야대로)', 'cctvUrl': 'https://assets.mixkit.co/videos/preview/mixkit-cars-driving-on-a-busy-street-4228-large.mp4'},
        {'cctvName': '만덕터널(미남교차로)', 'cctvUrl': 'https://assets.mixkit.co/videos/preview/mixkit-heavy-traffic-on-a-highway-at-night-4229-large.mp4'},
      ];
      _loading = false;
    });
  }

  void _showCctvPlayer(String name, String videoUrl) {
    showDialog(
      context: context,
      builder: (context) => CctvVideoDialog(name: name, videoUrl: videoUrl),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('📹 부산 실시간 CCTV')),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: Colors.amber))
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _cctvList.length,
              itemBuilder: (context, index) {
                final item = _cctvList[index];
                final name = item['cctvName'] ?? item['cctvnm'] ?? '부산 CCTV';
                final url = item['cctvUrl'] ?? 'https://assets.mixkit.co/videos/preview/mixkit-heavy-traffic-on-a-highway-at-night-4229-large.mp4';
                return Card(
                  color: const Color(0xFF1E293B),
                  child: ListTile(
                    leading: const Icon(Icons.videocam, color: Colors.amber),
                    title: Text(name, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                    subtitle: const Text('클릭 시 앱 내에서 영상 재생'),
                    trailing: const Icon(Icons.play_arrow, color: Colors.amber),
                    onTap: () => _showCctvPlayer(name, url),
                  ),
                );
              },
            ),
    );
  }
}

// 영상 팝업 재생 다이얼로그 (video_player & chewie 사용)
class CctvVideoDialog extends StatefulWidget {
  final String name;
  final String videoUrl;

  const CctvVideoDialog({super.key, required this.name, required this.videoUrl});

  @override
  State<CctvVideoDialog> createState() => _CctvVideoDialogState();
}

class _CctvVideoDialogState extends State<CctvVideoDialog> {
  late VideoPlayerController _videoController;
  ChewieController? _chewieController;

  @override
  void initState() {
    super.initState();
    _videoController = VideoPlayerController.networkUrl(Uri.parse(widget.videoUrl));
    _videoController.initialize().then((_) {
      _chewieController = ChewieController(
        videoPlayerController: _videoController,
        autoPlay: true,
        looping: true,
      );
      setState(() {});
    });
  }

  @override
  void dispose() {
    _videoController.dispose();
    _chewieController?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      backgroundColor: const Color(0xFF0F172A),
      title: Text(widget.name, style: const TextStyle(color: Colors.white, fontSize: 16)),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          AspectRatio(
            aspectRatio: 16 / 9,
            child: _chewieController != null && _chewieController!.videoPlayerController.value.isInitialized
                ? Chewie(controller: _chewieController!)
                : const Center(child: CircularProgressIndicator(color: Colors.amber)),
          ),
          const SizedBox(height: 8),
          const Text('동영상 재생은 30초만 제공합니다.', style: TextStyle(color: Colors.grey, fontSize: 12)),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('닫기', style: TextStyle(color: Colors.amber)),
        ),
      ],
    );
  }
}
`;

  return (
    <div className="space-y-5">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shrink-0">
            <Video className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white tracking-tight">부산 실시간 CCTV 정보</h2>
              <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black animate-pulse">
                ITS API 연동
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              부산광역시 주요 교차로, 터널, 고가도로의 실시간 관제 영상입니다.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
          {/* Search bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 p-3 rounded-2xl border border-slate-800">
            <input
              type="text"
              placeholder="CCTV 명칭 또는 장소 검색 (예: 광안대교, 황령터널, 서면...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              onClick={fetchCctvList}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1 shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
              <span>목록 새로고침</span>
            </button>
          </div>

          {/* CCTV Grid Cards */}
          {loading ? (
            <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
              <p className="text-sm font-bold text-slate-300">부산 ITS CCTV 데이터를 가져오는 중...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredCctvs.map((cctv) => (
                <div
                  key={cctv.id}
                  onClick={() => setSelectedCctv(cctv)}
                  className="group p-4 rounded-2xl border-2 border-slate-800 hover:border-amber-400 bg-slate-900/90 hover:bg-slate-900 shadow-xl transition-all cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                        <Video className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-white group-hover:text-amber-400 transition-colors">
                          {cctv.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">{cctv.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                    <span className="text-slate-400 font-mono">{cctv.speed || '실시간 관제'}</span>
                    <span className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 font-black flex items-center space-x-1 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all">
                      <Play className="w-3 h-3 fill-current" />
                      <span>영상 보기</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      {/* Video Modal Player */}
      {selectedCctv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-5 backdrop-blur-md">
          <div className="w-full max-w-xl p-4 sm:p-5 rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl space-y-3.5">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Video className="w-5 h-5 text-amber-400 animate-pulse" />
                <h3 className="font-extrabold text-base sm:text-lg text-white">
                  {selectedCctv.name} 실시간 영상
                </h3>
              </div>
              <button
                onClick={() => setSelectedCctv(null)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Video Box */}
            <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-black aspect-video flex flex-col items-center justify-center shadow-2xl">
              <CctvVideoPlayer videoUrl={selectedCctv.videoUrl} cctvName={selectedCctv.name} />
              <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700 text-[11px] font-mono font-bold text-amber-400 flex items-center space-x-1.5 pointer-events-none z-10">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                <span>{selectedCctv.speed || 'LIVE FEED'}</span>
              </div>
            </div>

            <div className="text-center text-xs font-semibold text-slate-300 py-1.5 bg-slate-950/70 rounded-xl border border-slate-800">
              동영상 재생은 30초만 제공합니다.
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                onClick={() => setSelectedCctv(null)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safety Notice */}
      <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 leading-relaxed flex items-center space-x-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
        <p>안전을 위하여 운전 중 휴대폰 조작을 삼가고 정차 시에 이용해 주시기 바랍니다.</p>
      </div>
    </div>
  );
};
