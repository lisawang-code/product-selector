// 产品选型助手 - 主应用逻辑

class ProductSelector {
    constructor() {
        this.filters = {
            productType: [],
            material: [],
            diameterMin: null,
            diameterMax: null,
            tensileStrength: null
        };
        this.compareList = []; // 对比列表
        this.currentResults = []; // 当前搜索结果
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateResultCount();
    }

    bindEvents() {
        // 筛选芯片点击
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const group = e.target.closest('.filter-options').id;
                const value = e.target.dataset.value;
                this.toggleFilter(group, value, e.target);
            });
        });

        // 快捷筛选标签 - 直接按类别搜索
        document.querySelectorAll('.quick-filter').forEach(filter => {
            filter.addEventListener('click', (e) => {
                const text = e.target.dataset.text;
                document.getElementById('naturalInput').value = text;
                
                // 将显示文本映射到category值
                const categoryMap = {
                    '1-Piece Fixing Ties': '1-piece',
                    '2-Piece Fixing Ties': '2-piece',
                    'ATS Clips': 'ats-clip',
                    'Channels & Brackets': 'channels-andbrackets',
                    'Clips': 'clip',
                    'Metal Clips': 'metal-clip',
                    'Protection Parts': 'protection-parts',
                    'PV Parts': 'pv-parts',
                    'SST Products': 'sst',
                    'Tool Parts': 'tool-parts',
                    'Wiring Ducts': 'wiring-ducts-and-accessories'
                };
                
                const category = categoryMap[text];
                if (category) {
                    // 清空其他筛选条件
                    this.clearAllFilters();
                    // 设置类别筛选
                    this.filters.productType = [category];
                    // 高亮对应的筛选芯片
                    document.querySelectorAll('#productType .filter-chip').forEach(chip => {
                        if (chip.dataset.value === category) {
                            chip.classList.add('active');
                        }
                    });
                    // 执行搜索
                    this.searchProducts();
                }
            });
        });

        // 清空按钮
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearAllFilters();
        });

        // 下拉选择
        document.getElementById('tensileStrength').addEventListener('change', (e) => {
            this.filters.tensileStrength = e.target.value ? parseFloat(e.target.value) : null;
        });

        // 范围输入
        document.getElementById('diameterMin').addEventListener('input', (e) => {
            this.filters.diameterMin = e.target.value ? parseFloat(e.target.value) : null;
        });

        document.getElementById('diameterMax').addEventListener('input', (e) => {
            this.filters.diameterMax = e.target.value ? parseFloat(e.target.value) : null;
        });

        // 搜索按钮
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.searchProducts();
        });

        // 智能分析按钮
        document.getElementById('analyzeBtn').addEventListener('click', () => {
            this.analyzeNaturalLanguage();
        });

        // 弹窗关闭
        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeModal();
        });

        // 弹窗放大/缩小
        document.getElementById('modalZoomIn')?.addEventListener('click', () => {
            this.zoomModal(1);
        });
        
        document.getElementById('modalZoomOut')?.addEventListener('click', () => {
            this.zoomModal(-1);
        });

        document.getElementById('productModal').addEventListener('click', (e) => {
            if (e.target.id === 'productModal') {
                this.closeModal();
            }
        });

        // 对比功能
        document.getElementById('compareBtn')?.addEventListener('click', () => {
            this.showCompareModal();
        });

        document.getElementById('compareModalClose')?.addEventListener('click', () => {
            this.closeCompareModal();
        });

        document.getElementById('compareModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'compareModal') {
                this.closeCompareModal();
            }
        });

        document.getElementById('clearCompare')?.addEventListener('click', () => {
            this.clearCompareList();
        });
    }

    toggleFilter(group, value, element) {
        const filterArray = this.filters[group];
        const index = filterArray.indexOf(value);
        
        if (index > -1) {
            filterArray.splice(index, 1);
            element.classList.remove('active');
        } else {
            filterArray.push(value);
            element.classList.add('active');
        }
    }

    // 自然语言分析
    analyzeNaturalLanguage() {
        const input = document.getElementById('naturalInput').value.trim();
        if (!input) {
            alert('请输入产品需求描述');
            return;
        }

        // 显示加载状态
        const btn = document.getElementById('analyzeBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> 分析中...';
        btn.disabled = true;

        // 模拟分析延迟
        setTimeout(() => {
            const parsedFilters = this.parseNaturalLanguage(input);
            this.applyParsedFilters(parsedFilters);
            this.searchProducts();
            
            btn.innerHTML = originalText;
            btn.disabled = false;
        }, 800);
    }

    parseNaturalLanguage(text) {
        const parsed = {
            productType: [],
            material: [],
            diameterMin: null,
            diameterMax: null,
            tensileStrength: null,
            holeDiaMin: null,
            holeDiaMax: null,
            panelThicknessMin: null,
            panelThicknessMax: null,
            color: null,
            searchKeywords: []
        };

        const lowerText = text.toLowerCase();

        // 解析产品类型 - 11个类别（与数据中的category值匹配）
        if (lowerText.includes('1-piece') || lowerText.includes('1 piece') || lowerText.includes('一体式')) {
            parsed.productType.push('1-piece');
        }
        if (lowerText.includes('2-piece') || lowerText.includes('2 piece') || lowerText.includes('分体式')) {
            parsed.productType.push('2-piece');
        }
        if (lowerText.includes('ats') || lowerText.includes('ats clip')) {
            parsed.productType.push('ats-clip');
        }
        if (lowerText.includes('channel') || lowerText.includes('bracket') || lowerText.includes('通道') || lowerText.includes('支架')) {
            parsed.productType.push('channels-andbrackets');
        }
        if (lowerText.includes('clip') || lowerText.includes('卡扣') || lowerText.includes('线夹')) {
            parsed.productType.push('clip');
        }
        if (lowerText.includes('metal clip') || lowerText.includes('金属卡扣')) {
            parsed.productType.push('metal-clip');
        }
        if (lowerText.includes('protection') || lowerText.includes('保护件')) {
            parsed.productType.push('protection-parts');
        }
        if (lowerText.includes('pv') || lowerText.includes('光伏')) {
            parsed.productType.push('pv-parts');
        }
        if (lowerText.includes('sst')) {
            parsed.productType.push('sst');
        }
        if (lowerText.includes('tool') || lowerText.includes('工具')) {
            parsed.productType.push('tool-parts');
        }
        if (lowerText.includes('duct') || lowerText.includes('线槽') || lowerText.includes('配线槽')) {
            parsed.productType.push('wiring-ducts-and-accessories');
        }

        // 解析捆径范围 (Bundle Dia)
        const bundleDiaPattern = /(?:bundle\s*dia|捆径|捆绑直径)[\s:：]*(\d+\.?\d*)\s*[-~]\s*(\d+\.?\d*)/i;
        const bundleDiaMatch = text.match(bundleDiaPattern);
        if (bundleDiaMatch) {
            parsed.diameterMin = parseFloat(bundleDiaMatch[1]);
            parsed.diameterMax = parseFloat(bundleDiaMatch[2]);
        }

        // 解析孔径范围 (Hole Dia) - 支持带关键词或不带关键词
        const holeDiaPattern = /(?:fix(?:ing)?\s*hole|孔径|开孔|安装孔)[\s:：]*(\d+\.?\d*)\s*(?:x|X|\*|×|[-~])\s*(\d+\.?\d*)/i;
        const holeDiaMatch = text.match(holeDiaPattern);
        if (holeDiaMatch) {
            parsed.holeDiaMin = parseFloat(holeDiaMatch[1]);
            parsed.holeDiaMax = parseFloat(holeDiaMatch[2]);
        }
        
        // 直接匹配数字x数字格式（如 7x12, 6.2x12.2）作为孔径
        // 注意：优先匹配带关键词的孔径，如果没有则尝试直接匹配数字x数字格式
        if (!parsed.holeDiaMin) {
            // 查找所有数字x数字的匹配
            const simpleHolePattern = /(\d+\.?\d*)\s*(?:x|X|\*|×)\s*(\d+\.?\d*)/g;
            const matches = [...text.matchAll(simpleHolePattern)];
            
            for (const match of matches) {
                const val1 = parseFloat(match[1]);
                const val2 = parseFloat(match[2]);
                
                // 如果输入中包含"孔径"、"hole"等关键词，优先作为孔径
                if (/孔径|hole|开孔|安装孔/i.test(text)) {
                    parsed.holeDiaMin = val1;
                    parsed.holeDiaMax = val2;
                    break;
                }
                
                // 如果没有关键词，根据值范围判断
                // 孔径通常在 1-50mm 范围
                if (val1 >= 1 && val1 <= 50 && val2 >= 1 && val2 <= 50) {
                    // 检查是否可能是捆径（捆径通常也是x格式，但一般描述为"捆径"）
                    // 如果文本中没有提到捆径，则认为是孔径
                    if (!/捆径|bundle|捆绑/i.test(text)) {
                        parsed.holeDiaMin = val1;
                        parsed.holeDiaMax = val2;
                        break;
                    }
                }
            }
        }

        // 解析板厚范围 (Panel Thickness)
        const panelPattern = /(?:panel|板厚|板材厚度|适用板厚)[\s:：]*(\d+\.?\d*)\s*[-~]\s*(\d+\.?\d*)/i;
        const panelMatch = text.match(panelPattern);
        if (panelMatch) {
            parsed.panelThicknessMin = parseFloat(panelMatch[1]);
            parsed.panelThicknessMax = parseFloat(panelMatch[2]);
        }

        // 解析拉力 (Loop Strength)
        const strengthPattern = /(?:(?:loop\s*)?strength|拉力|拉伸强度)[\s:：]*(\d+)\s*(?:N|n)?/i;
        const strengthMatch = text.match(strengthPattern);
        if (strengthMatch) {
            parsed.tensileStrength = parseInt(strengthMatch[1]);
        }
        const simpleStrengthMatch = text.match(/(\d+)\s*[Nn]/);
        if (simpleStrengthMatch && !parsed.tensileStrength) {
            parsed.tensileStrength = parseInt(simpleStrengthMatch[1]);
        }

        // 解析颜色 (Color)
        const colorPattern = /(?:color|颜色|色彩)[\s:：]*(black|white|red|blue|green|yellow|natural|grey|gray)/i;
        const colorMatch = text.match(colorPattern);
        if (colorMatch) {
            parsed.color = colorMatch[1].charAt(0).toUpperCase() + colorMatch[1].slice(1).toLowerCase();
        }
        const colors = ['black', 'white', 'red', 'blue', 'green', 'yellow', 'natural', 'grey', 'gray'];
        for (const c of colors) {
            if (lowerText.includes(c) && !parsed.color) {
                parsed.color = c.charAt(0).toUpperCase() + c.slice(1);
                if (parsed.color === 'Grey') parsed.color = 'Gray';
                break;
            }
        }

        // 解析材料 (Material) - 支持主要材料类型
        if (lowerText.includes('pa66hirhs')) parsed.material.push('PA66HIRHS');
        else if (lowerText.includes('pa66hs')) parsed.material.push('PA66HS');
        else if (lowerText.includes('pa66w')) parsed.material.push('PA66W');
        else if (lowerText.includes('pa66')) parsed.material.push('PA66');
        if (lowerText.includes('pa46')) parsed.material.push('PA46');
        if (lowerText.includes('pa6gf15')) parsed.material.push('PA6GF15');
        else if (lowerText.includes('pa6')) parsed.material.push('PA6');
        if (lowerText.includes('pp')) parsed.material.push('PP');
        if (lowerText.includes('pet')) parsed.material.push('PET');
        if (lowerText.includes('pom')) parsed.material.push('POM');
        if (lowerText.includes('pc/abs')) parsed.material.push('PC/ABS');
        if (lowerText.includes('ss304')) parsed.material.push('SS304');
        if (lowerText.includes('ss316')) parsed.material.push('SS316');
        if (lowerText.includes('pvc')) parsed.material.push('PVC');
        if (lowerText.includes('peek')) parsed.material.push('PEEK');
        if (lowerText.includes('pa66')) parsed.material.push('PA66');
        if (lowerText.includes('hirhs')) parsed.material.push('HIRHS');
        if (lowerText.includes('pa46')) parsed.material.push('PA46');
        if (lowerText.includes('pp')) parsed.material.push('PP');
        if (lowerText.includes('peek')) parsed.material.push('PEEK');

        // 收集搜索关键词
        parsed.searchKeywords = text.split(/\s+/).filter(k => k.length > 1);

        return parsed;
    }

    applyParsedFilters(parsed) {
        // 重置UI上的筛选芯片（只重置与解析结果相关的）
        document.querySelectorAll('.filter-chip').forEach(chip => {
            // 如果是类别筛选，保留当前激活状态（用户可能已经点击了类别按钮）
            const isCategoryChip = chip.closest('#productType');
            if (!isCategoryChip) {
                chip.classList.remove('active');
            }
        });

        // 应用解析的筛选条件 - 保留已有的筛选条件，合并新解析的
        // 保留已有的 productType（如果用户点击了类别按钮）
        const existingProductType = this.filters.productType || [];
        
        this.filters = {
            // 如果解析出新的类别则使用，否则保留已有的
            productType: parsed.productType?.length > 0 ? parsed.productType : existingProductType,
            // 材料：合并已有的和新解析的
            material: [...new Set([...(this.filters.material || []), ...(parsed.material || [])])],
            // 其他参数：优先使用新解析的，如果没有则保留已有的
            diameterMin: parsed.diameterMin !== null ? parsed.diameterMin : this.filters.diameterMin,
            diameterMax: parsed.diameterMax !== null ? parsed.diameterMax : this.filters.diameterMax,
            tensileStrength: parsed.tensileStrength !== null ? parsed.tensileStrength : this.filters.tensileStrength,
            holeDiaMin: parsed.holeDiaMin !== null ? parsed.holeDiaMin : this.filters.holeDiaMin,
            holeDiaMax: parsed.holeDiaMax !== null ? parsed.holeDiaMax : this.filters.holeDiaMax,
            panelThicknessMin: parsed.panelThicknessMin !== null ? parsed.panelThicknessMin : this.filters.panelThicknessMin,
            panelThicknessMax: parsed.panelThicknessMax !== null ? parsed.panelThicknessMax : this.filters.panelThicknessMax,
            color: parsed.color !== null ? parsed.color : this.filters.color,
            searchKeywords: parsed.searchKeywords || []
        };

        // 更新UI
        parsed.productType?.forEach(type => {
            const chip = document.querySelector(`#productType [data-value="${type}"]`);
            if (chip) chip.classList.add('active');
        });

        parsed.material?.forEach(mat => {
            const chip = document.querySelector(`#material [data-value="${mat}"]`);
            if (chip) chip.classList.add('active');
        });

        if (parsed.tensileStrength) {
            document.getElementById('tensileStrength').value = parsed.tensileStrength;
        }

        if (parsed.diameterMin) {
            document.getElementById('diameterMin').value = parsed.diameterMin;
        }

        if (parsed.diameterMax) {
            document.getElementById('diameterMax').value = parsed.diameterMax;
        }
    }

    // 搜索产品
    searchProducts() {
        const results = this.filterProducts();
        this.displayResults(results);
    }

    filterProducts() {
        return productDatabase.map(product => {
            let score = 0;
            let matchCount = 0;
            let totalCriteria = 0;
            const specs = product.specs || {};

            // 产品类型匹配
            if (this.filters.productType.length > 0) {
                totalCriteria++;
                if (this.filters.productType.includes(product.category)) {
                    score += 25;
                    matchCount++;
                }
            }

            // 材料匹配（支持包含匹配，如 PA66 可匹配 (PA66)、PA66HS、PA66HIRHS 等）
            if (this.filters.material.length > 0) {
                totalCriteria++;
                const productMaterial = product.material || '';
                // 检查是否包含任一选中的材料
                const isMatch = this.filters.material.some(m => {
                    // 如果产品材料包含筛选的材料代码（如 PA66HS 包含 PA66）
                    return productMaterial.toUpperCase().includes(m.toUpperCase());
                });
                if (isMatch) {
                    score += 15;
                    matchCount++;
                }
            }

            // 拉力匹配（宽松匹配：±20%范围内都匹配）
            if (this.filters.tensileStrength) {
                totalCriteria++;
                const searchStrength = this.filters.tensileStrength;
                const productStrength = product.tensileStrength || specs.tensileStrength || 0;
                
                // 计算拉力差异比例
                const diffRatio = Math.abs(productStrength - searchStrength) / searchStrength;
                
                if (diffRatio === 0) {
                    // 完全匹配
                    score += 25;
                    matchCount++;
                } else if (diffRatio <= 0.1) {
                    // 差异在10%以内
                    score += 20;
                    matchCount++;
                } else if (diffRatio <= 0.2) {
                    // 差异在20%以内
                    score += 15;
                    matchCount++;
                } else if (diffRatio <= 0.3) {
                    // 差异在30%以内
                    score += 10;
                } else if (diffRatio <= 0.5) {
                    // 差异在50%以内
                    score += 5;
                }
                // 差异超过50%不匹配
            }

            // 捆径匹配（宽松匹配：范围有交集即匹配）
            if (this.filters.diameterMin || this.filters.diameterMax) {
                totalCriteria++;
                const searchMin = this.filters.diameterMin || 0;
                const searchMax = this.filters.diameterMax || searchMin;
                const productBundleMin = specs.bundleDiaMin || 0;
                const productBundleMax = specs.bundleDiaMax || productBundleMin || 0;
                
                // 宽松匹配：只要两个范围有交集就匹配
                const hasIntersection = (productBundleMin <= searchMax && productBundleMax >= searchMin);
                
                if (hasIntersection) {
                    const overlapStart = Math.max(productBundleMin, searchMin);
                    const overlapEnd = Math.min(productBundleMax, searchMax);
                    const overlapSize = Math.max(0, overlapEnd - overlapStart);
                    const searchSize = searchMax - searchMin;
                    const overlapRatio = searchSize > 0 ? overlapSize / searchSize : 1;
                    
                    if (overlapRatio >= 0.8) score += 25;
                    else if (overlapRatio >= 0.5) score += 18;
                    else score += 12;
                    matchCount++;
                } else {
                    const gap = Math.min(
                        Math.abs(productBundleMax - searchMin),
                        Math.abs(productBundleMin - searchMax)
                    );
                    if (gap <= Math.max(searchSize * 0.2, 2)) score += 5;
                }
            }

            // 孔径匹配（宽松匹配：只要产品孔径范围和搜索范围有交集就匹配）
            if (this.filters.holeDiaMin || this.filters.holeDiaMax) {
                totalCriteria++;
                const searchMin = this.filters.holeDiaMin || 0;
                const searchMax = this.filters.holeDiaMax || searchMin;
                const productHoleMin = specs.holeDiaMin || 0;
                const productHoleMax = specs.holeDiaMax || productHoleMin || 0;
                
                // 宽松匹配：只要两个范围有交集就匹配
                // 产品范围: [productHoleMin, productHoleMax]
                // 搜索范围: [searchMin, searchMax]
                // 有交集的条件: productHoleMin <= searchMax && productHoleMax >= searchMin
                const hasIntersection = (productHoleMin <= searchMax && productHoleMax >= searchMin);
                
                if (hasIntersection) {
                    // 计算匹配程度
                    const overlapStart = Math.max(productHoleMin, searchMin);
                    const overlapEnd = Math.min(productHoleMax, searchMax);
                    const overlapSize = Math.max(0, overlapEnd - overlapStart);
                    const searchSize = searchMax - searchMin;
                    const overlapRatio = searchSize > 0 ? overlapSize / searchSize : 1;
                    
                    if (overlapRatio >= 0.8) {
                        score += 25;
                    } else if (overlapRatio >= 0.5) {
                        score += 18;
                    } else {
                        score += 12;
                    }
                    matchCount++;
                } else {
                    // 没有交集但比较接近
                    const gap = Math.min(
                        Math.abs(productHoleMax - searchMin),
                        Math.abs(productHoleMin - searchMax)
                    );
                    if (gap <= 2) { // 差距在2mm以内
                        score += 5;
                    }
                }
            }

            // 板厚匹配（宽松匹配：范围有交集即匹配）
            if (this.filters.panelThicknessMin || this.filters.panelThicknessMax) {
                totalCriteria++;
                const searchMin = this.filters.panelThicknessMin || 0;
                const searchMax = this.filters.panelThicknessMax || searchMin;
                const productPanelMin = specs.panelThicknessMin || 0;
                const productPanelMax = specs.panelThicknessMax || productPanelMin || 0;
                
                // 宽松匹配：只要两个范围有交集就匹配
                const hasIntersection = (productPanelMin <= searchMax && productPanelMax >= searchMin);
                
                if (hasIntersection) {
                    const overlapStart = Math.max(productPanelMin, searchMin);
                    const overlapEnd = Math.min(productPanelMax, searchMax);
                    const overlapSize = Math.max(0, overlapEnd - overlapStart);
                    const searchSize = searchMax - searchMin;
                    const overlapRatio = searchSize > 0 ? overlapSize / searchSize : 1;
                    
                    if (overlapRatio >= 0.8) score += 25;
                    else if (overlapRatio >= 0.5) score += 18;
                    else score += 12;
                    matchCount++;
                } else {
                    const gap = Math.min(
                        Math.abs(productPanelMax - searchMin),
                        Math.abs(productPanelMin - searchMax)
                    );
                    if (gap <= Math.max(searchSize * 0.2, 0.5)) score += 5;
                }
            }

            // 颜色匹配
            if (this.filters.color) {
                totalCriteria++;
                const productColors = product.color || [];
                if (productColors.some(c => c.toLowerCase() === this.filters.color.toLowerCase())) {
                    score += 15;
                    matchCount++;
                }
            }

            // 搜索关键词匹配（全文搜索）
            if (this.filters.searchKeywords && this.filters.searchKeywords.length > 0) {
                totalCriteria++;
                const searchText = this.filters.searchKeywords.join(' ').toLowerCase();
                const productText = [
                    product.name,
                    product.description,
                    product.categoryName,
                    product.material,
                    product.id,
                    ...(product.color || []),
                    specs.bundleDiaMin?.toString(),
                    specs.bundleDiaMax?.toString(),
                    specs.holeDiaMin?.toString(),
                    specs.holeDiaMax?.toString(),
                    specs.panelThicknessMin?.toString(),
                    specs.panelThicknessMax?.toString(),
                    specs.tensileStrength?.toString()
                ].filter(Boolean).join(' ').toLowerCase();
                
                // 检查所有关键词是否都匹配
                const allKeywordsMatch = this.filters.searchKeywords.every(kw => 
                    productText.includes(kw.toLowerCase())
                );
                if (allKeywordsMatch) {
                    score += 20;
                    matchCount++;
                } else if (this.filters.searchKeywords.some(kw => productText.includes(kw.toLowerCase()))) {
                    score += 10;
                }
            }

            // 如果没有设置任何筛选条件，显示所有产品但分数较低
            if (totalCriteria === 0) {
                score = 50;
            }

            return {
                ...product,
                matchScore: Math.min(score, 100),
                matchRatio: totalCriteria > 0 ? matchCount / totalCriteria : 0.5
            };
        }).filter(p => p.matchScore > 0)
          .sort((a, b) => b.matchScore - a.matchScore);
    }

    displayResults(results) {
        const section = document.getElementById('resultsSection');
        const list = document.getElementById('resultsList');
        const countEl = document.getElementById('resultCount');

        this.currentResults = results; // 保存当前结果
        section.classList.add('visible');
        countEl.textContent = `找到 ${results.length} 个产品`;

        if (results.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🔍</div>
                    <div class="empty-text">未找到匹配的产品，请调整筛选条件</div>
                </div>
            `;
            return;
        }

        list.innerHTML = results.map((product, index) => this.createProductCard(product, index)).join('');

        // 绑定卡片事件
        list.querySelectorAll('.product-card').forEach((card, index) => {
            // 点击查看详情
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.compare-checkbox')) {
                    this.showProductDetail(results[index]);
                }
            });

            // 对比复选框
            const checkbox = card.querySelector('.compare-checkbox input');
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    this.toggleCompare(results[index], e.target.checked);
                });
            }
        });

        // 滚动到结果区域
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    createProductCard(product, index) {
        const params = [];
        const specs = product.specs || {};
        
        // 捆径范围
        if (specs.bundleDiaMin !== undefined && specs.bundleDiaMax !== undefined) {
            if (specs.bundleDiaMin === specs.bundleDiaMax) {
                params.push(`捆径<strong>${specs.bundleDiaMax}</strong>mm`);
            } else {
                params.push(`捆径<strong>${specs.bundleDiaMin}-${specs.bundleDiaMax}</strong>mm`);
            }
        } else if (specs.bundleDiaMax !== undefined) {
            params.push(`捆径<strong>${specs.bundleDiaMax}</strong>mm`);
        }
        
        // 孔径范围
        if (specs.holeDiaMin !== undefined && specs.holeDiaMax !== undefined) {
            if (specs.holeDiaMin === specs.holeDiaMax) {
                params.push(`孔径<strong>${specs.holeDiaMax}</strong>mm`);
            } else {
                params.push(`孔径<strong>${specs.holeDiaMin}-${specs.holeDiaMax}</strong>mm`);
            }
        } else if (specs.holeDiaMax !== undefined) {
            params.push(`孔径<strong>${specs.holeDiaMax}</strong>mm`);
        }
        
        // 板厚范围
        if (specs.panelThicknessMin !== undefined && specs.panelThicknessMax !== undefined) {
            if (specs.panelThicknessMin === specs.panelThicknessMax) {
                params.push(`板厚<strong>${specs.panelThicknessMax}</strong>mm`);
            } else {
                params.push(`板厚<strong>${specs.panelThicknessMin}-${specs.panelThicknessMax}</strong>mm`);
            }
        } else if (specs.panelThicknessMax !== undefined) {
            params.push(`板厚<strong>${specs.panelThicknessMax}</strong>mm`);
        }
        
        // 拉力
        if (product.tensileStrength || specs.tensileStrength) {
            const strength = product.tensileStrength || specs.tensileStrength;
            params.push(`拉力<strong>${strength}</strong>N`);
        }
        
        // 材料
        if (product.material) {
            params.push(`材料<strong>${product.material}</strong>`);
        }
        
        // 颜色
        if (product.color && product.color.length > 0) {
            params.push(`颜色<strong>${product.color.join('/')}</strong>`);
        }

        const isInCompare = this.compareList.some(p => p.id === product.id);

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-header">
                    <span class="product-name">${product.name}</span>
                    <span class="product-type">${product.categoryName}</span>
                </div>
                <div class="product-desc">${product.description}</div>
                <div class="product-params">
                    ${params.map(p => `<span class="param-tag">${p}</span>`).join('')}
                </div>
                <div class="match-score">
                    <span class="match-label">匹配度</span>
                    <div class="match-bar">
                        <div class="match-fill" style="width: ${product.matchScore}%"></div>
                    </div>
                    <span class="match-value">${Math.round(product.matchScore)}%</span>
                </div>
                <label class="compare-checkbox">
                    <input type="checkbox" ${isInCompare ? 'checked' : ''} 
                           ${this.compareList.length >= 4 && !isInCompare ? 'disabled' : ''}>
                    <span>对比</span>
                </label>
            </div>
        `;
    }

    showProductDetail(product) {
        const modal = document.getElementById('productModal');
        const title = document.getElementById('modalTitle');
        const body = document.getElementById('modalBody');

        title.textContent = `${product.name} - ${product.categoryName}`;

        const specsHtml = Object.entries(product.specs).map(([key, value]) => `
            <div class="detail-item">
                <div class="detail-label">${this.translateSpecKey(key)}</div>
                <div class="detail-value">${value}</div>
            </div>
        `).join('');

        const featuresHtml = (product.features || []).map(f => `<li>${f}</li>`).join('');

        body.innerHTML = `
            <div class="detail-section">
                <h3>产品描述</h3>
                <p class="detail-desc">${product.description}</p>
            </div>
            
            <div class="detail-section">
                <h3>技术参数</h3>
                <div class="detail-grid">
                    ${specsHtml}
                </div>
            </div>
            
            <div class="detail-section">
                <h3>产品特点</h3>
                <ul class="detail-features">
                    ${featuresHtml}
                </ul>
            </div>
            
            <div class="detail-section">
                <h3>应用场景</h3>
                <p class="detail-desc">
                    ${(product.applications || []).map(app => this.translateApp(app)).join('、') || '通用场景'}
                </p>
            </div>
        `;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('productModal');
        const modalContent = document.getElementById('modalContent');
        modal.classList.remove('active');
        modalContent.classList.remove('zoomed');
        this.zoomLevel = 0;
        document.body.style.overflow = '';
    }

    zoomModal(direction) {
        const modalContent = document.getElementById('modalContent');
        const zoomInBtn = document.getElementById('modalZoomIn');
        const zoomOutBtn = document.getElementById('modalZoomOut');
        
        if (!this.zoomLevel) this.zoomLevel = 0;
        
        this.zoomLevel += direction;
        
        // 限制缩放级别 (0-2)
        if (this.zoomLevel >= 2) {
            this.zoomLevel = 2;
            if (zoomInBtn) zoomInBtn.disabled = true;
        } else {
            if (zoomInBtn) zoomInBtn.disabled = false;
        }
        
        if (this.zoomLevel <= 0) {
            this.zoomLevel = 0;
            if (zoomOutBtn) zoomOutBtn.disabled = true;
            modalContent.classList.remove('zoomed');
        } else {
            if (zoomOutBtn) zoomOutBtn.disabled = false;
            modalContent.classList.add('zoomed');
        }
    }

    clearAllFilters() {
        // 清空输入框
        document.getElementById('naturalInput').value = '';
        
        // 重置所有筛选器
        this.filters = {
            productType: [],
            material: [],
            diameterMin: null,
            diameterMax: null,
            tensileStrength: null
        };

        // 清空UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });

        document.getElementById('tensileStrength').value = '';
        document.getElementById('diameterMin').value = '';
        document.getElementById('diameterMax').value = '';

        // 隐藏结果
        document.getElementById('resultsSection').classList.remove('visible');
    }

    translateSpecKey(key) {
        const translations = {
            width: '宽度',
            length: '长度',
            height: '高度',
            maxBundleDia: '最大捆径',
            minTensile: '最小拉力',
            tempRange: '温度范围',
            material: '材料',
            color: '颜色',
            baseSize: '底座尺寸',
            mounting: '安装方式',
            maxTieWidth: '最大扎带宽',
            adhesive: '背胶',
            screwType: '螺丝规格',
            panelThickness: '适用板厚',
            clipDia: '卡扣直径',
            overallLength: '总长度'
        };
        return translations[key] || key;
    }

    translateApp(app) {
        const translations = {
            automotive: '汽车',
            engine: '发动机舱',
            interior: '内饰',
            chassis: '底盘',
            appliance: '家电',
            aerospace: '航空',
            industrial: '工业',
            marine: '船舶',
            cabinet: '机柜'
        };
        return translations[app] || app;
    }

    updateResultCount() {
        document.getElementById('resultCount').textContent = '';
    }

    // ==================== 产品对比功能 ====================

    toggleCompare(product, isChecked) {
        if (isChecked) {
            if (this.compareList.length >= 4) {
                alert('最多可同时对比4个产品');
                return;
            }
            if (!this.compareList.some(p => p.id === product.id)) {
                this.compareList.push(product);
            }
        } else {
            this.compareList = this.compareList.filter(p => p.id !== product.id);
        }
        this.updateCompareButton();
    }

    updateCompareButton() {
        const btn = document.getElementById('compareBtn');
        const count = document.getElementById('compareCount');
        if (btn && count) {
            count.textContent = this.compareList.length;
            btn.style.display = this.compareList.length > 0 ? 'flex' : 'none';
        }
    }

    showCompareModal() {
        if (this.compareList.length < 2) {
            alert('请至少选择2个产品进行对比');
            return;
        }

        const modal = document.getElementById('compareModal');
        const body = document.getElementById('compareModalBody');

        // 生成对比表格
        const rows = this.generateCompareRows();
        
        body.innerHTML = `
            <div class="compare-table-wrapper">
                <table class="compare-table">
                    <thead>
                        <tr>
                            <th>参数</th>
                            ${this.compareList.map(p => `
                                <th>
                                    <div class="compare-product-header">
                                        <div class="compare-product-name">${p.name}</div>
                                        <div class="compare-product-type">${p.categoryName}</div>
                                    </div>
                                </th>
                            `).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </div>
        `;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    generateCompareRows() {
        const params = [
            { key: 'categoryName', label: '产品类型' },
            { key: 'subcategory', label: '子类别' },
            { key: 'material', label: '材料' },
            { key: 'width', label: '宽度(mm)', format: v => v || '-' },
            { key: 'length', label: '长度(mm)', format: v => v || '-' },
            { key: 'diameter', label: '捆径(mm)', format: v => v || '-' },
            { key: 'tensileStrength', label: '拉力(N)', format: v => v || '-' },
            { key: 'temperature', label: '耐温(°C)' },
            { key: 'color', label: '颜色', format: v => v ? v.join(', ') : '-' },
            { key: 'features', label: '特点', format: v => v ? v.join('、') : '-' },
        ];

        return params.map(param => `
            <tr>
                <td class="param-label">${param.label}</td>
                ${this.compareList.map(p => {
                    let value = p[param.key];
                    if (param.format) {
                        value = param.format(value);
                    } else if (Array.isArray(value)) {
                        value = value.join('、');
                    }
                    return `<td>${value || '-'}</td>`;
                }).join('')}
            </tr>
        `).join('');
    }

    closeCompareModal() {
        const modal = document.getElementById('compareModal');
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    clearCompareList() {
        this.compareList = [];
        this.updateCompareButton();
        this.closeCompareModal();
        // 刷新结果列表以更新复选框状态
        if (this.currentResults.length > 0) {
            this.displayResults(this.currentResults);
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new ProductSelector();
});
