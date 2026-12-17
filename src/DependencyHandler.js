import gulp from "gulp";
import path from "path";

import {mergeStream} from "./util/MergeStream.js";

const GLOB_REGEXP = /^(!?)\/?(.*)$/;

const DependencyHandler = Object.freeze({

    handleCategoryEntry(categoryEntry, handlerFn) {
        if (!categoryEntry) {
            return [];
        }
        const result = [];
        if (Array.isArray(categoryEntry)) {
            for (const entry of categoryEntry) {
                result.push(this.handleCategoryEntry(entry, handlerFn));
            }
        } else {
            result.push(handlerFn(categoryEntry));
        }
        return result.flat();
    },

    handleCategory(dependencyList, category, handlerFn) {
        const result = [];
        for (const dependency of dependencyList) {
            if (category in dependency) {
                const categoryEntry = dependency[category];
                result.push(handlerFn(categoryEntry, dependency.name));
            }
        }
        return result.flat();
    },

    copyDependencies(nodeFolder, targetFolder, fileGlobs, categoryEntry, processorFn = (e) => e) {
        const result = this.handleCategoryEntry(categoryEntry, (entry) => {
            const SRC = path.resolve(nodeFolder, entry.src);
            const DST = `${targetFolder}/${entry.dest}`;
            fileGlobs = fileGlobs.map((glob) => {
                if (GLOB_REGEXP.test(glob)) {
                    const [, neg, path] = GLOB_REGEXP.exec(glob);
                    return `${neg}${SRC}/${path}`;
                }
                return void 0;
            });
            // ---
            let res = gulp.src(fileGlobs);
            res = processorFn(res, SRC, DST);
            res = res.pipe(gulp.dest(DST));
            return res;
        });
        return mergeStream(...result);
    },

    copyScripts(nodeFolder, targetFolder, dependencyList = {}, processorFn = (e) => e) {
        const result = this.handleCategory(dependencyList, "js", (entry) => {
            const fileGlobs = [
                "**/*.js"
            ];
            return this.copyDependencies(nodeFolder, targetFolder, fileGlobs, entry, processorFn);
        });
        return mergeStream(...result);
    },

    copyStyles(nodeFolder, targetFolder, dependencyList = {}, processorFn = (e) => e) {
        const result = this.handleCategory(dependencyList, "css", (entry) => {
            const fileGlobs = [
                "**/*.css",
                "!**/*.js.css"
            ];
            return this.copyDependencies(nodeFolder, targetFolder, fileGlobs, entry, processorFn);
        });
        return mergeStream(...result);
    },

    copyFonts(nodeFolder, targetFolder, dependencyList = {}, processorFn = (e) => e) {
        const result = this.handleCategory(dependencyList, "fonts", (entry) => {
            const fileGlobs = [
                "**/*.ttf",
                "**/*.eot",
                "**/*.otf",
                "**/*.woff",
                "**/*.woff2",
                "**/*.svg"
            ];
            return this.copyDependencies(nodeFolder, targetFolder, fileGlobs, entry, processorFn);
        });
        return mergeStream(...result);
    },

    copyImages(nodeFolder, targetFolder, dependencyList = {}, processorFn = (e) => e) {
        const result = this.handleCategory(dependencyList, "images", (entry) => {
            const fileGlobs = [
                "**/*.apng",
                "**/*.png",
                "**/*.avif",
                "**/*.gif",
                "**/*.jpg",
                "**/*.jpeg",
                "**/*.jfif",
                "**/*.pjpeg",
                "**/*.pjp",
                "**/*.jxl",
                "**/*.svg",
                "**/*.webp",
                "**/*.bmp",
                "**/*.ico",
                "**/*.cur",
                "**/*.tif",
                "**/*.tiff"
            ];
            return this.copyDependencies(nodeFolder, targetFolder, fileGlobs, entry, processorFn);
        });
        return mergeStream(...result);
    },

    copyJSON(nodeFolder, targetFolder, dependencyList = {}, processorFn = (e) => e) {
        const result = this.handleCategory(dependencyList, "json", (entry) => {
            const fileGlobs = [
                "**/*.json"
            ];
            return this.copyDependencies(nodeFolder, targetFolder, fileGlobs, entry, processorFn);
        });
        return mergeStream(...result);
    }

});

export default DependencyHandler;
